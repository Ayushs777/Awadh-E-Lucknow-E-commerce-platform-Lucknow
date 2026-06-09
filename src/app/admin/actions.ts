"use server";

import connectToDatabase from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { Category } from "@/models/Category";
import { Coupon } from "@/models/Coupon";
import { Ticket } from "@/models/Ticket";
import { AttributeDefinition } from "@/models/AttributeDefinition";
import { StoreSettings } from "@/models/StoreSettings";
import { AuditLog } from "@/models/AuditLog";
import { Address } from "@/models/Address";
import { revalidatePath } from "next/cache";
import { clerkClient, currentUser } from "@clerk/nextjs/server";

import { ADMIN_EMAIL, isAdminEmail } from "@/lib/admin-email";
import { restoreStockItems } from "@/lib/inventory";

async function requireAdmin() {
  const user = await currentUser();
  if (!user || !isAdminEmail(user.primaryEmailAddress?.emailAddress)) {
    throw new Error("Unauthorized: Access Denied");
  }
}

async function requireUser(email: string) {
  const user = await currentUser();
  if (!user || user.primaryEmailAddress?.emailAddress?.toLowerCase() !== email.toLowerCase()) {
    throw new Error("Unauthorized: Access Denied");
  }
}

// Products
export async function getProducts(options?: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  subcategory?: string;
  minPrice?: number;
  maxPrice?: number;
  stockStatus?: 'in_stock' | 'out_stock';
  productStatus?: 'Active' | 'Draft' | 'Out of Stock';
  brand?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  await requireAdmin();
  await connectToDatabase();

  const isPaginated = options && (
    options.page !== undefined ||
    options.limit !== undefined ||
    options.search !== undefined ||
    options.category !== undefined ||
    options.subcategory !== undefined ||
    options.minPrice !== undefined ||
    options.maxPrice !== undefined ||
    options.stockStatus !== undefined ||
    options.productStatus !== undefined ||
    options.brand !== undefined ||
    options.sortBy !== undefined
  );

  if (!isPaginated) {
    const products = await Product.find({}).sort({ createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(products));
  }

  const page = options.page || 1;
  const limit = options.limit || 10;
  const skip = (page - 1) * limit;

  // Build query
  const query: any = {};

  if (options.search) {
    const searchRegex = new RegExp(options.search, 'i');
    query.$or = [
      { name: searchRegex },
      { category: searchRegex },
      { "variants.sku": searchRegex }
    ];
  }

  if (options.category) {
    query.category = { $regex: new RegExp(`^${options.category}$`, 'i') };
  }

  if (options.subcategory) {
    query.subcategory = { $regex: new RegExp(`^${options.subcategory}$`, 'i') };
  }

  if (options.brand) {
    query.brand = { $regex: new RegExp(`^${options.brand}$`, 'i') };
  }

  if (options.minPrice !== undefined || options.maxPrice !== undefined) {
    query.price = {};
    if (options.minPrice !== undefined) query.price.$gte = options.minPrice;
    if (options.maxPrice !== undefined) query.price.$lte = options.maxPrice;
  }

  if (options.stockStatus) {
    if (options.stockStatus === 'in_stock') {
      query.stock = { $gt: 0 };
    } else if (options.stockStatus === 'out_stock') {
      query.stock = { $lte: 0 };
    }
  }

  if (options.productStatus) {
    if (options.productStatus === 'Out of Stock') {
      query.stock = { $lte: 0 };
    } else {
      query.status = options.productStatus;
      if (options.productStatus === 'Active') {
        query.stock = { $gt: 0 }; // Active and In Stock
      }
    }
  }

  // Build sort
  let sort: any = { createdAt: -1 };
  if (options.sortBy) {
    const order = options.sortOrder === 'asc' ? 1 : -1;
    if (options.sortBy === 'price') {
      sort = { price: order };
    } else if (options.sortBy === 'name') {
      sort = { name: order };
    } else if (options.sortBy === 'date') {
      sort = { createdAt: order };
    } else if (options.sortBy === 'stock') {
      sort = { stock: order };
    }
  }

  const total = await Product.countDocuments(query);
  const products = await Product.find(query)
    .sort(sort)
    .skip(skip)
    .limit(limit)
    .lean();

  return {
    products: JSON.parse(JSON.stringify(products)),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit)
  };
}

export async function getProductById(id: string) {
  await requireAdmin();
  await connectToDatabase();
  const product = await Product.findById(id).lean();
  return JSON.parse(JSON.stringify(product));
}

export async function createProduct(data: any) {
  await requireAdmin();
  await connectToDatabase();
  
  const price = Number(data.price);
  const comparePrice = data.comparePrice ? Number(data.comparePrice) : undefined;
  const discount = (comparePrice && comparePrice > price) 
    ? Math.round(((comparePrice - price) / comparePrice) * 100) 
    : 0;
  
  const formattedPrice = `Rs. ${price.toLocaleString('en-IN')}`;
  const originalPrice = comparePrice ? `Rs. ${comparePrice.toLocaleString('en-IN')}` : undefined;
  
  let stock = data.stock ? Number(data.stock) : 0;
  if (data.variants && data.variants.length > 0) {
    stock = data.variants.reduce((sum: number, v: any) => sum + Number(v.stock || 0), 0);
  }

  const image = data.images && data.images.length > 0 ? data.images[0] : (data.image || "");

  const finalData = {
    ...data,
    price,
    comparePrice,
    discount,
    formattedPrice,
    originalPrice,
    stock,
    image
  };

  const product = await Product.create(finalData);
  await logAdminAction({
    action: "Create Product",
    resourceType: "product",
    resourceId: product._id.toString(),
    resourceName: product.name,
    details: `Created product "${product.name}" with brand "${product.brand}" under category "${product.category}".`,
  });
  revalidatePath("/admin/products");
}

export async function updateProduct(id: string, data: any) {
  await requireAdmin();
  await connectToDatabase();
  
  const price = Number(data.price);
  const comparePrice = data.comparePrice ? Number(data.comparePrice) : undefined;
  const discount = (comparePrice && comparePrice > price) 
    ? Math.round(((comparePrice - price) / comparePrice) * 100) 
    : 0;
  
  const formattedPrice = `Rs. ${price.toLocaleString('en-IN')}`;
  const originalPrice = comparePrice ? `Rs. ${comparePrice.toLocaleString('en-IN')}` : undefined;
  
  let stock = data.stock ? Number(data.stock) : 0;
  if (data.variants && data.variants.length > 0) {
    stock = data.variants.reduce((sum: number, v: any) => sum + Number(v.stock || 0), 0);
  }

  const image = data.images && data.images.length > 0 ? data.images[0] : (data.image || "");

  const finalData = {
    ...data,
    price,
    comparePrice,
    discount,
    formattedPrice,
    originalPrice,
    stock,
    image
  };

  const product = await Product.findByIdAndUpdate(id, finalData, { new: true });
  if (product) {
    await logAdminAction({
      action: "Update Product",
      resourceType: "product",
      resourceId: product._id.toString(),
      resourceName: product.name,
      details: `Updated product "${product.name}". Price set to ${price}, stock set to ${stock}.`,
    });
  }
  revalidatePath("/admin/products");
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  await connectToDatabase();
  const product = await Product.findByIdAndDelete(id);
  if (product) {
    await logAdminAction({
      action: "Delete Product",
      resourceType: "product",
      resourceId: id,
      resourceName: product.name,
      details: `Deleted product "${product.name}" permanently.`,
    });
  }
  revalidatePath("/admin/products");
}

// Orders
export async function getOrders() {
  await requireAdmin();
  await connectToDatabase();
  const orders = await Order.find({}).sort({ date: -1 }).lean();
  return JSON.parse(JSON.stringify(orders));
}

export async function updateOrderStatus(id: string, status: string) {
  await requireAdmin();
  await connectToDatabase();
  const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
  if (order) {
    await logAdminAction({
      action: "Update Order Status",
      resourceType: "order",
      resourceId: id,
      resourceName: order.customerName,
      details: `Updated status of order #${id} to "${status}".`,
    });
  }
  revalidatePath("/admin/orders");
  revalidatePath("/admin"); // For dashboard recent orders
}

export async function deleteOrder(id: string) {
  await requireAdmin();
  await connectToDatabase();
  await Order.findByIdAndDelete(id);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

// Users (Clerk)
export async function getClerkUsers() {
  await requireAdmin();
  await connectToDatabase();
  const client = await clerkClient();
  const usersResponse = await client.users.getUserList({
    limit: 100,
    orderBy: "-created_at",
  });
  
  const users = usersResponse.data.map((user) => ({
    id: user.id,
    name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || "No Name",
    email: user.emailAddresses[0]?.emailAddress || "No Email",
    joinDate: new Date(user.createdAt).toLocaleDateString(),
    role: (user.publicMetadata?.role as string) || "Customer",
    avatarInitials: (user.firstName?.[0] || "U").toUpperCase(),
    ordersCount: 0,
    totalSpent: 0,
  }));

  const emails = users.map((u) => u.email).filter(Boolean);
  const orders = await Order.find({ customerEmail: { $in: emails } }).lean();

  return users.map((u) => {
    const userOrders = orders.filter((o) => o.customerEmail.toLowerCase() === u.email.toLowerCase());
    return {
      ...u,
      ordersCount: userOrders.length,
      totalSpent: userOrders.reduce((sum: number, o: any) => sum + (o.total || 0), 0),
    };
  });
}

export async function updateUserRole(userId: string, role: string) {
  await requireAdmin();
  const client = await clerkClient();
  await client.users.updateUserMetadata(userId, {
    publicMetadata: { role },
  });
  revalidatePath("/admin/users");
}

// Categories
export async function getCategories() {
  await connectToDatabase();
  let categories = await Category.find({}).populate({ path: "parent", strictPopulate: false }).sort({ name: 1 }).lean();
  
  if (categories.length === 0) {
    const defaults = [
      { name: "Saree", slug: "saree", description: "Graceful traditional Sarees" },
      { name: "Indo Western", slug: "indo-western", description: "Modern Indo Western fusion wear" },
      { name: "Suit Set", slug: "suit-set", description: "Timeless traditional Suit Sets" },
      { name: "Co-ord Set", slug: "co-ord-set", description: "Stylish matching Co-ord Sets" },
    ];
    await Category.insertMany(defaults);
    categories = await Category.find({}).populate({ path: "parent", strictPopulate: false }).sort({ name: 1 }).lean();
  }
  
  return JSON.parse(JSON.stringify(categories));
}

export async function createCategory(data: { name: string; slug: string; description?: string; parent?: string | null }) {
  await requireAdmin();
  await connectToDatabase();
  await Category.create({
    name: data.name,
    slug: data.slug,
    description: data.description,
    parent: data.parent || null,
  });
  revalidatePath("/admin/categories");
}

export async function deleteCategory(id: string) {
  await requireAdmin();
  await connectToDatabase();
  await Category.findByIdAndDelete(id);
  await Category.updateMany({ parent: id }, { parent: null });
  revalidatePath("/admin/categories");
}

// Attribute Definitions
export async function getAttributeDefinitions(category?: string, subcategory?: string, productType?: string) {
  await requireAdmin();
  await connectToDatabase();
  
  const count = await AttributeDefinition.countDocuments();
  if (count === 0) {
    const defaults = [
      // Men T-Shirt
      {
        category: "Clothing",
        subcategory: "Men",
        productType: "T-Shirt",
        attributeNames: ["Fabric", "Fit", "Pattern", "Sleeve Type", "Neck Type", "Occasion"]
      },
      // Men Shirt
      {
        category: "Clothing",
        subcategory: "Men",
        productType: "Shirt",
        attributeNames: ["Fabric", "Fit", "Pattern", "Sleeve Type", "Neck Type", "Occasion"]
      },
      // Men Jeans
      {
        category: "Clothing",
        subcategory: "Men",
        productType: "Jeans",
        attributeNames: ["Fabric", "Fit", "Pattern", "Wash", "Stretch"]
      },
      // Women Dress
      {
        category: "Clothing",
        subcategory: "Women",
        productType: "Dress",
        attributeNames: ["Fabric", "Fit", "Length", "Pattern", "Sleeve Type", "Neck Type", "Occasion"]
      },
      // Women Top
      {
        category: "Clothing",
        subcategory: "Women",
        productType: "Top",
        attributeNames: ["Fabric", "Fit", "Pattern", "Sleeve Type", "Neck Type", "Occasion"]
      },
      // Women Ethnic
      {
        category: "Clothing",
        subcategory: "Women",
        productType: "Ethnic",
        attributeNames: ["Kurta Type", "Dupatta Included", "Work Type", "Bottom Type"]
      },
      // Kids T-Shirt
      {
        category: "Clothing",
        subcategory: "Kids",
        productType: "T-Shirt",
        attributeNames: ["Fabric", "Pattern", "Sleeve Type", "Neck Type"]
      }
    ];
    await AttributeDefinition.insertMany(defaults);
  }

  if (category && subcategory && productType) {
    const doc = await AttributeDefinition.findOne({
      category: { $regex: new RegExp(`^${category}$`, "i") },
      subcategory: { $regex: new RegExp(`^${subcategory}$`, "i") },
      productType: { $regex: new RegExp(`^${productType}$`, "i") },
    }).lean();
    if (doc) return JSON.parse(JSON.stringify(doc));
  }

  if (category) {
    const doc = await AttributeDefinition.findOne({
      $or: [
        { category: { $regex: new RegExp(`^${category}$`, "i") } },
        { subcategory: { $regex: new RegExp(`^${category}$`, "i") } },
        { productType: { $regex: new RegExp(`^${category}$`, "i") } }
      ]
    }).lean();
    if (doc) return JSON.parse(JSON.stringify(doc));
  }

  const allDocs = await AttributeDefinition.find({}).lean();
  return JSON.parse(JSON.stringify(allDocs));
}

// Coupons
export async function getCoupons() {
  await requireAdmin();
  await connectToDatabase();
  const coupons = await Coupon.find({}).sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(coupons));
}

export async function createCoupon(data: any) {
  await requireAdmin();
  await connectToDatabase();
  const coupon = await Coupon.create(data);
  await logAdminAction({
    action: "Create Coupon",
    resourceType: "coupon",
    resourceId: coupon._id.toString(),
    resourceName: coupon.code,
    details: `Created coupon "${coupon.code}" with discount type "${coupon.discountType}".`,
  });
  revalidatePath("/admin/coupons");
}

export async function toggleCoupon(id: string, isActive: boolean) {
  await requireAdmin();
  await connectToDatabase();
  const coupon = await Coupon.findByIdAndUpdate(id, { isActive }, { new: true });
  if (coupon) {
    await logAdminAction({
      action: "Toggle Coupon",
      resourceType: "coupon",
      resourceId: id,
      resourceName: coupon.code,
      details: `${isActive ? "Activated" : "Deactivated"} coupon "${coupon.code}".`,
    });
  }
  revalidatePath("/admin/coupons");
}

export async function deleteCoupon(id: string) {
  await requireAdmin();
  await connectToDatabase();
  const coupon = await Coupon.findByIdAndDelete(id);
  if (coupon) {
    await logAdminAction({
      action: "Delete Coupon",
      resourceType: "coupon",
      resourceId: id,
      resourceName: coupon.code,
      details: `Deleted coupon "${coupon.code}".`,
    });
  }
  revalidatePath("/admin/coupons");
}

// Support Tickets
export async function getTickets() {
  await requireAdmin();
  await connectToDatabase();
  const tickets = await Ticket.find({}).sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(tickets));
}

export async function getUserTickets(email: string) {
  await requireUser(email);
  await connectToDatabase();
  const tickets = await Ticket.find({ userEmail: email }).sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(tickets));
}

export async function createTicket(data: any) {
  await requireUser(data.userEmail);
  await connectToDatabase();
  await Ticket.create(data);
  revalidatePath("/support");
}

export async function resolveTicket(id: string, reply: string) {
  await requireAdmin();
  await connectToDatabase();
  await Ticket.findByIdAndUpdate(id, { 
    status: "Resolved", 
    adminReply: reply 
  });
  revalidatePath("/admin/support");
  revalidatePath("/support");
}

// Inline Inventory Update
export async function updateVariantStock(productId: string, sku: string, stock: number) {
  await requireAdmin();
  await connectToDatabase();

  const result = await Product.updateOne(
    { _id: productId, "variants.sku": sku },
    { $set: { "variants.$.stock": stock } }
  );

  const product = await Product.findById(productId);
  if (product && product.variants && product.variants.length > 0) {
    const totalStock = product.variants.reduce((sum: number, v: any) => sum + Number(v.stock || 0), 0);
    await Product.findByIdAndUpdate(productId, { stock: totalStock });
  }

  revalidatePath("/admin/products");
  revalidatePath("/admin/inventory");
}

// Orders by User
export async function getOrdersByUserEmail(email: string) {
  await requireAdmin();
  await connectToDatabase();
  const orders = await Order.find({ customerEmail: { $regex: new RegExp(`^${email}$`, "i") } }).sort({ date: -1 }).lean();
  return JSON.parse(JSON.stringify(orders));
}

// Duplicate Product
export async function duplicateProduct(id: string) {
  await requireAdmin();
  await connectToDatabase();

  const originalProduct = await Product.findById(id).lean();
  if (!originalProduct) {
    throw new Error("Product to duplicate not found.");
  }

  const baseSlug = `${originalProduct.slug}-copy`;
  let uniqueSlug = baseSlug;
  let counter = 1;
  while (await Product.findOne({ slug: uniqueSlug })) {
    uniqueSlug = `${baseSlug}-${counter}`;
    counter++;
  }

  const duplicateData = {
    ...originalProduct,
    _id: undefined,
    name: `${originalProduct.name} (Copy)`,
    slug: uniqueSlug,
    status: 'Draft' as const,
    createdAt: undefined,
    updatedAt: undefined
  };

  const newProduct = await Product.create(duplicateData);
  revalidatePath("/admin/products");
  return JSON.parse(JSON.stringify(newProduct));
}

// Bulk Actions
export async function bulkDeleteProducts(ids: string[]) {
  await requireAdmin();
  await connectToDatabase();
  await Product.deleteMany({ _id: { $in: ids } });
  revalidatePath("/admin/products");
}

export async function bulkUpdateProductStatus(ids: string[], status: 'Active' | 'Draft') {
  await requireAdmin();
  await connectToDatabase();
  await Product.updateMany({ _id: { $in: ids } }, { status });
  revalidatePath("/admin/products");
}

export async function bulkApplyProductDiscount(ids: string[], discountPercentage: number) {
  await requireAdmin();
  await connectToDatabase();

  const products = await Product.find({ _id: { $in: ids } });
  for (const product of products) {
    const comparePrice = product.comparePrice || product.price;
    const newPrice = Math.round(comparePrice * (1 - discountPercentage / 100));
    
    product.price = newPrice;
    product.comparePrice = comparePrice;
    product.discount = discountPercentage;
    product.formattedPrice = `Rs. ${newPrice.toLocaleString('en-IN')}`;
    product.originalPrice = `Rs. ${comparePrice.toLocaleString('en-IN')}`;

    if (product.variants && product.variants.length > 0) {
      product.variants = product.variants.map((v: any) => {
        const vCompare = v.price || product.price;
        const vNew = Math.round(vCompare * (1 - discountPercentage / 100));
        return {
          ...v,
          price: vNew
        };
      });
    }

    await product.save();
  }

  revalidatePath("/admin/products");
}

export async function bulkAssignProductCategory(ids: string[], category: string, subcategory?: string) {
  await requireAdmin();
  await connectToDatabase();
  await Product.updateMany(
    { _id: { $in: ids } },
    { category, subcategory: subcategory || undefined, productType: undefined }
  );
  revalidatePath("/admin/products");
}

// ──────────────────────────────────────────────────────────────────
// Store Settings
// ──────────────────────────────────────────────────────────────────
export async function getStoreSettings() {
  await connectToDatabase();
  let settings = await StoreSettings.findOne({}).lean();
  if (!settings) {
    settings = await StoreSettings.create({});
    settings = await StoreSettings.findOne({}).lean();
  }
  return JSON.parse(JSON.stringify(settings));
}

export async function saveStoreSettings(data: {
  storeName?: string;
  supportEmail?: string;
  currency?: string;
  phone?: string;
  address?: string;
  logoUrl?: string;
  razorpayKeyId?: string;
  razorpayKeySecret?: string;
  gstNumber?: string;
  freeShippingThreshold?: number;
  shippingCharge?: number;
  defaultGstRate?: 0 | 5 | 12 | 18;
}) {
  await requireAdmin();
  await connectToDatabase();
  const existing = await StoreSettings.findOne({});
  if (existing) {
    await StoreSettings.findByIdAndUpdate(existing._id, data);
  } else {
    await StoreSettings.create(data);
  }
  await logAdminAction({
    action: "Update Settings",
    resourceType: "settings",
    details: "Updated company settings and default tax/payment configurations.",
  });
  revalidatePath("/admin/settings");
  revalidatePath("/admin");
}

// ──────────────────────────────────────────────────────────────────
// Advanced Order Actions
// ──────────────────────────────────────────────────────────────────
export async function updateOrderTracking(id: string, trackingId: string) {
  await requireAdmin();
  await connectToDatabase();
  await Order.findByIdAndUpdate(id, { trackingId });
  revalidatePath("/admin/orders");
}

export async function cancelOrder(id: string, reason: string) {
  await requireAdmin();
  await connectToDatabase();
  const order = await Order.findById(id);
  if (!order) {
    throw new Error("Order not found");
  }
  if (order.status !== "Cancelled" && order.items?.length) {
    await restoreStockItems(
      order.items.map((item: { id: string; quantity: number; selectedSize?: string; selectedColor?: string }) => ({
        id: item.id,
        quantity: item.quantity,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
      }))
    );
  }
  await Order.findByIdAndUpdate(id, { status: "Cancelled", cancelReason: reason });
  revalidatePath("/admin/orders");
}

export async function approveReturn(id: string) {
  await requireAdmin();
  await connectToDatabase();
  await Order.findByIdAndUpdate(id, { status: "Returned" });
  revalidatePath("/admin/orders");
}

export async function getOrderForInvoice(id: string) {
  await requireAdmin();
  await connectToDatabase();
  const order = await Order.findById(id).lean();
  const settings = await StoreSettings.findOne({}).lean();
  
  if (order && order.items) {
    const defaultGst = settings?.defaultGstRate ?? 12;
    const itemsWithGst = await Promise.all(
      order.items.map(async (item: any) => {
        const prod = await Product.findOne({ name: item.name }).lean();
        const gstRate = prod?.gstRate ?? defaultGst;
        return {
          ...item,
          gstRate,
        };
      })
    );
    order.items = itemsWithGst;
  }

  return {
    order: JSON.parse(JSON.stringify(order)),
    store: JSON.parse(JSON.stringify(settings || {})),
  };
}

// ──────────────────────────────────────────────────────────────────
// CSV Export Helpers
// ──────────────────────────────────────────────────────────────────
export async function exportOrdersCSV(filters?: { status?: string; startDate?: string; endDate?: string }) {
  await requireAdmin();
  await connectToDatabase();

  const query: any = {};
  if (filters?.status) query.status = filters.status;
  if (filters?.startDate || filters?.endDate) {
    query.date = {};
    if (filters?.startDate) query.date.$gte = new Date(filters.startDate);
    if (filters?.endDate) query.date.$lte = new Date(filters.endDate);
  }

  const orders = await Order.find(query).sort({ date: -1 }).lean();

  const rows = orders.map((o: any) => {
    const productSummary = (o.items || [])
      .map((i: any) => `${i.name}${i.selectedSize ? ` (${i.selectedSize})` : ""}${i.selectedColor ? `/${i.selectedColor}` : ""} x${i.quantity}`)
      .join("; ");
    return [
      o._id?.toString(),
      o.customerName,
      o.customerEmail,
      o.customerPhone,
      productSummary,
      o.total,
      o.paymentMethod,
      o.paymentId || "",
      o.status,
      o.couponCode || "",
      o.discountAmount || 0,
      o.trackingId || "",
      new Date(o.date).toLocaleDateString("en-IN"),
    ];
  });

  const headers = [
    "Order ID", "Customer Name", "Email", "Phone",
    "Products", "Total (₹)", "Payment Method", "Payment ID",
    "Status", "Coupon Code", "Discount (₹)", "Tracking ID", "Date"
  ];

  return { headers, rows };
}

export async function exportUsersCSV() {
  await requireAdmin();
  await connectToDatabase();
  const client = await clerkClient();
  const usersResponse = await client.users.getUserList({ limit: 500, orderBy: "-created_at" });
  const users = usersResponse.data.map((user) => ({
    id: user.id,
    name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || "No Name",
    email: user.emailAddresses[0]?.emailAddress || "No Email",
    phone: user.phoneNumbers?.[0]?.phoneNumber || "",
    joinDate: new Date(user.createdAt).toLocaleDateString("en-IN"),
    role: (user.publicMetadata?.role as string) || "Customer",
  }));

  const emails = users.map((u) => u.email).filter(Boolean);
  const orders = await Order.find({ customerEmail: { $in: emails } }).lean();

  const rows = users.map((u) => {
    const userOrders = orders.filter((o: any) => o.customerEmail?.toLowerCase() === u.email.toLowerCase());
    const totalSpent = userOrders.reduce((sum: number, o: any) => sum + (o.total || 0), 0);
    return [u.name, u.email, u.phone, u.role, userOrders.length, totalSpent, u.joinDate];
  });

  const headers = ["Name", "Email", "Phone", "Role", "Total Orders", "Total Spent (₹)", "Joined Date"];
  return { headers, rows };
}

// ──────────────────────────────────────────────────────────────────
// Coupon Usage Increment
// ──────────────────────────────────────────────────────────────────
export async function incrementCouponUsage(code: string) {
  await connectToDatabase();
  await Coupon.findOneAndUpdate({ code: code.toUpperCase() }, { $inc: { usageCount: 1 } });
}

export async function updateCoupon(id: string, data: any) {
  await requireAdmin();
  await connectToDatabase();
  await Coupon.findByIdAndUpdate(id, data);
  revalidatePath("/admin/coupons");
}

// ──────────────────────────────────────────────────────────────────
// Audit Log
// ──────────────────────────────────────────────────────────────────
export async function logAdminAction(params: {
  action: string;
  resourceType: "product" | "order" | "user" | "coupon" | "category" | "settings" | "inventory";
  resourceId?: string;
  resourceName?: string;
  details?: string;
}) {
  try {
    await connectToDatabase();
    const user = await currentUser();
    const adminEmail = user?.primaryEmailAddress?.emailAddress || "unknown";
    await AuditLog.create({ adminEmail, ...params });
  } catch (e) {
    console.error("Failed to log admin action:", e);
  }
}

export async function getAuditLogs(limit = 100) {
  await requireAdmin();
  await connectToDatabase();
  const logs = await AuditLog.find({}).sort({ createdAt: -1 }).limit(limit).lean();
  return JSON.parse(JSON.stringify(logs));
}

// ──────────────────────────────────────────────────────────────────
// Address Management (Customer)
// ──────────────────────────────────────────────────────────────────
export async function getUserAddresses(userEmail: string) {
  await connectToDatabase();
  const addresses = await Address.find({ userEmail }).sort({ isDefault: -1, createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(addresses));
}

export async function createAddress(data: {
  userEmail: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault?: boolean;
}) {
  await connectToDatabase();
  if (data.isDefault) {
    await Address.updateMany({ userEmail: data.userEmail }, { isDefault: false });
  }
  const address = await Address.create(data);
  revalidatePath("/profile/addresses");
  return JSON.parse(JSON.stringify(address));
}

export async function updateAddress(id: string, userEmail: string, data: Partial<{
  label: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
}>) {
  await connectToDatabase();
  if (data.isDefault) {
    await Address.updateMany({ userEmail }, { isDefault: false });
  }
  await Address.findOneAndUpdate({ _id: id, userEmail }, data);
  revalidatePath("/profile/addresses");
}

export async function deleteAddress(id: string, userEmail: string) {
  await connectToDatabase();
  await Address.findOneAndDelete({ _id: id, userEmail });
  revalidatePath("/profile/addresses");
}

export async function setDefaultAddress(id: string, userEmail: string) {
  await connectToDatabase();
  await Address.updateMany({ userEmail }, { isDefault: false });
  await Address.findOneAndUpdate({ _id: id, userEmail }, { isDefault: true });
  revalidatePath("/profile/addresses");
}

// ──────────────────────────────────────────────────────────────────
// Return Request (Customer)
// ──────────────────────────────────────────────────────────────────
export async function requestReturn(orderId: string, reason: string) {
  await connectToDatabase();
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");
  const email = user.primaryEmailAddress?.emailAddress;
  if (!email) throw new Error("No email");

  const order = await Order.findOne({
    _id: orderId,
    customerEmail: { $regex: new RegExp(`^${email}$`, "i") },
  });
  if (!order) throw new Error("Order not found");
  if (order.status !== "Delivered") throw new Error("Only delivered orders can be returned");

  await Order.findByIdAndUpdate(orderId, {
    status: "Return Requested",
    returnReason: reason,
  });
  revalidatePath("/profile/orders");
  revalidatePath("/admin/orders");
}

// ──────────────────────────────────────────────────────────────────
// Product Search (Public)
// ──────────────────────────────────────────────────────────────────
export async function searchProducts(query: string, limit = 20) {
  if (!query || query.trim().length < 2) return [];

  try {
    await connectToDatabase();
  } catch (error) {
    console.error("Search DB connection failed:", error);
    return [];
  }

  try {
    const searchRegex = new RegExp(query.trim(), "i");
    const products = await Product.find({
      status: "Active",
      $or: [
        { name: searchRegex },
        { category: searchRegex },
        { brand: searchRegex },
        { tags: searchRegex },
        { "variants.sku": searchRegex },
      ],
    })
      .select("name slug image formattedPrice price category brand discount")
      .limit(limit)
      .lean();

    return JSON.parse(JSON.stringify(products));
  } catch (error) {
    console.error("Search query failed:", error);
    return [];
  }
}

export async function getRelatedProducts(slug: string, category: string, limit = 4) {
  await connectToDatabase();
  const products = await Product.find({
    status: "Active",
    slug: { $ne: slug },
    category: { $regex: new RegExp(`^${category}$`, "i") },
  })
    .select("name slug image formattedPrice originalPrice price discount category")
    .limit(limit)
    .lean();
  return JSON.parse(JSON.stringify(products));
}

// ──────────────────────────────────────────────────────────────────
// Admin Analytics (Advanced)
// ──────────────────────────────────────────────────────────────────
export async function getAdvancedAnalytics() {
  await requireAdmin();
  await connectToDatabase();

  const now = new Date();
  const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

  const allOrders = await Order.find({}).lean();
  const completedOrders = allOrders.filter((o: any) =>
    ["Paid", "Shipped", "Delivered"].includes(o.status)
  );

  const thisMonthRevenue = completedOrders
    .filter((o: any) => new Date(o.date) >= startOfThisMonth)
    .reduce((sum: number, o: any) => sum + o.total, 0);

  const lastMonthRevenue = completedOrders
    .filter((o: any) => new Date(o.date) >= startOfLastMonth && new Date(o.date) <= endOfLastMonth)
    .reduce((sum: number, o: any) => sum + o.total, 0);

  // Monthly revenue for last 6 months
  const monthlyRevenue: { month: string; revenue: number; orders: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
    const label = d.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
    const monthOrders = completedOrders.filter((o: any) => {
      const orderDate = new Date(o.date);
      return orderDate >= d && orderDate <= end;
    });
    monthlyRevenue.push({
      month: label,
      revenue: monthOrders.reduce((sum: number, o: any) => sum + o.total, 0),
      orders: monthOrders.length,
    });
  }

  // Top selling products by revenue
  const productRevenue: Record<string, { name: string; revenue: number; units: number; image?: string }> = {};
  completedOrders.forEach((o: any) => {
    (o.items || []).forEach((item: any) => {
      const key = item.name;
      if (!productRevenue[key]) {
        productRevenue[key] = { name: key, revenue: 0, units: 0, image: item.image };
      }
      productRevenue[key].revenue += item.price * item.quantity;
      productRevenue[key].units += item.quantity;
    });
  });
  const topProducts = Object.values(productRevenue)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Order status distribution
  const statusDist: Record<string, number> = {};
  allOrders.forEach((o: any) => {
    statusDist[o.status] = (statusDist[o.status] || 0) + 1;
  });

  return JSON.parse(JSON.stringify({
    totalRevenue: completedOrders.reduce((sum: number, o: any) => sum + o.total, 0),
    thisMonthRevenue,
    lastMonthRevenue,
    revenueGrowth: lastMonthRevenue > 0
      ? Math.round(((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100)
      : 0,
    monthlyRevenue,
    topProducts,
    statusDist,
    totalOrders: allOrders.length,
    pendingOrders: allOrders.filter((o: any) => o.status === "Pending").length,
  }));
}

export async function getOrderByIdForUser(orderId: string) {
  await connectToDatabase();
  const user = await currentUser();
  if (!user) throw new Error("Unauthorized");
  const email = user.primaryEmailAddress?.emailAddress;
  const order = await Order.findOne({
    _id: orderId,
    customerEmail: { $regex: new RegExp(`^${email}$`, "i") },
  }).lean();
  if (!order) return null;
  return JSON.parse(JSON.stringify(order));
}
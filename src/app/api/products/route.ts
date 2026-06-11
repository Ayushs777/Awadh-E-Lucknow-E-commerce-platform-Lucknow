import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";

export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") || "All";
    const searchQuery = searchParams.get("search") || "";
    const genders = searchParams.get("genders")?.split(",").filter(Boolean) || [];
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sizes = searchParams.get("sizes")?.split(",").filter(Boolean) || [];
    const colors = searchParams.get("colors")?.split(",").filter(Boolean) || [];
    const sortBy = searchParams.get("sort") || "newest";

    let query: any = {};
    const andConditions: any[] = [];
    andConditions.push({ $or: [{ status: "Active" }, { status: { $exists: false } }] });

    // 1. Category logic (hierarchy aware)
    if (category !== "All") {
      const allCategories = await Category.find({}).lean();
      
      const getCategoryAndDescendantNames = (selectedName: string): string[] => {
        const names = [selectedName];
        const selectedDoc = allCategories.find((c: any) => c.name.toLowerCase() === selectedName.toLowerCase());
        if (!selectedDoc) return names;
        
        const queue = [selectedDoc._id.toString()];
        const visited = new Set<string>();
        
        while (queue.length > 0) {
          const currentId = queue.shift();
          if (!currentId || visited.has(currentId)) continue;
          visited.add(currentId);
          
          const children = allCategories.filter((c: any) => {
            const parentId = c.parent && typeof c.parent === 'object' ? c.parent._id.toString() : c.parent?.toString();
            return parentId === currentId;
          });
          
          children.forEach((child: any) => {
            if (!names.includes(child.name)) {
              names.push(child.name);
            }
            queue.push(child._id.toString());
          });
        }
        return names;
      };

      const categoryNames = getCategoryAndDescendantNames(category);
      const categoryRegex = categoryNames.map(name => new RegExp(`^${name}$`, 'i'));
      
      andConditions.push({
        $or: [
          { category: { $in: categoryRegex } },
          { subcategory: { $in: categoryRegex } },
          { productType: { $in: categoryRegex } }
        ]
      });
    }

    // 2. Search logic
    if (searchQuery) {
      andConditions.push({
        $or: [
          { name: { $regex: searchQuery, $options: "i" } },
          { description: { $regex: searchQuery, $options: "i" } },
          { brand: { $regex: searchQuery, $options: "i" } },
        ]
      });
    }

    // 3. Genders
    if (genders.length > 0) {
      query.gender = { $in: genders };
    }

    // 4. Price
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // 5. Variants (Sizes & Colors)
    if (sizes.length > 0 || colors.length > 0) {
      let elemMatch: any = { stock: { $gt: 0 } };
      if (sizes.length > 0) elemMatch.size = { $in: sizes };
      if (colors.length > 0) elemMatch.color = { $in: colors };
      andConditions.push({ variants: { $elemMatch: elemMatch } });
    }

    if (andConditions.length > 0) {
      query.$and = andConditions;
    }

    // 6. Sorting
    let sortOptions: any = {};
    if (sortBy === "price-asc") {
      sortOptions.price = 1;
    } else if (sortBy === "price-desc") {
      sortOptions.price = -1;
    } else {
      sortOptions.createdAt = -1; // newest
    }

    const products = await Product.find(query).sort(sortOptions).lean();

    // Map _id to id for frontend compatibility
    const mappedProducts = products.map((p: any) => ({
      ...p,
      id: p._id.toString(),
      _id: p._id.toString()
    }));

    return NextResponse.json({ products: mappedProducts });
  } catch (error: any) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

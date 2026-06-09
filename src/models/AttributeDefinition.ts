import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAttributeDefinition extends Document {
  category: string;
  subcategory: string;
  productType: string;
  attributeNames: string[];
  createdAt: Date;
  updatedAt: Date;
}

const AttributeDefinitionSchema = new Schema<IAttributeDefinition>(
  {
    category: { type: String, required: true },
    subcategory: { type: String, required: true },
    productType: { type: String, required: true },
    attributeNames: { type: [String], required: true },
  },
  { timestamps: true }
);

// Compound index to ensure uniqueness per hierarchical combination
AttributeDefinitionSchema.index({ category: 1, subcategory: 1, productType: 1 }, { unique: true });

export const AttributeDefinition: Model<IAttributeDefinition> =
  mongoose.models.AttributeDefinition ||
  mongoose.model<IAttributeDefinition>("AttributeDefinition", AttributeDefinitionSchema);

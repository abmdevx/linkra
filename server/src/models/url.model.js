import { model, Schema } from "mongoose";

const urlSchema = new Schema(
    {
        originalUrl: {
            type: String,
            required: true,
            trim: true,
        },
        shortUrl: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        // No default: the sparse unique index must skip links without an alias.
        alias: { 
            type: String, 
            unique: true, 
            sparse: true 
        },

        title: String,
        summary: String,

        tags: { 
            type: [String], 
            default: undefined 
        },

        suggestedAliases: { 
            type: [String], 
            default: undefined 
        },
        
        aiAttemptedAt: Date,
    },
    { timestamps: true }
);

const Url = model("Url", urlSchema);

export default Url;
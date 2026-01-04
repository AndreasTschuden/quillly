"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { FinancialHero } from "@/components/ui/hero-section";

// Demo component adapted for a Blog Post page with posting capability
const BlogPostHeroDemo = () => {

  const router = useRouter();

  return (
    <div className="w-full bg-background flex justify-center items-center px-6 py-16">
      <FinancialHero
        title={
          <>
            Discover, Read & <br />
            <span className="text-primary">Publish Your Own Blogs</span>
          </>
        }
        description="Explore insights from the community and share your own ideas by publishing blog posts directly on the platform."
        buttonText="Get started"
        buttonLink="/auth"
        imageUrl1="https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1974&q=80"
        imageUrl2="https://images.unsplash.com/photo-1509021436665-8f07dbf5bf1d?auto=format&fit=crop&w=1974&q=80"
      />
    </div>
  );
};

export default BlogPostHeroDemo;
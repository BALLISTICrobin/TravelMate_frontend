// Blog API utilities

import { BlogGenerationRequest, BlogResponse, BlogUpdateRequest } from './types';

const BLOG_API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8081';

// Generate a new blog
export async function generateBlog(
  userId: string, 
  request: BlogGenerationRequest
): Promise<BlogResponse> {
  const response = await fetch(`${BLOG_API_BASE_URL}/api/blog/generate?userId=${userId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`Failed to generate blog: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Get all blogs for a user
export async function getUserBlogs(userId: string): Promise<BlogResponse[]> {
  const response = await fetch(`${BLOG_API_BASE_URL}/api/blog/user/${userId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch user blogs: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Get specific blog by ID
export async function getBlogById(blogId: number, userId: string): Promise<BlogResponse> {
  const response = await fetch(`${BLOG_API_BASE_URL}/api/blog/${blogId}?userId=${userId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch blog: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Update blog content
export async function updateBlog(
  blogId: number, 
  userId: string, 
  updateData: BlogUpdateRequest
): Promise<BlogResponse> {
  const response = await fetch(`${BLOG_API_BASE_URL}/api/blog/${blogId}?userId=${userId}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updateData),
  });

  if (!response.ok) {
    throw new Error(`Failed to update blog: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Delete blog
export async function deleteBlog(blogId: number, userId: string): Promise<void> {
  const response = await fetch(`${BLOG_API_BASE_URL}/api/blog/${blogId}?userId=${userId}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to delete blog: ${response.status} ${response.statusText}`);
  }
}
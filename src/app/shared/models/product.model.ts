export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  image: string;
  category?: string;
}

export interface Slide {
  id?: number;
  image: string;
  text: string;
  linkProduct: string;
}

export interface Combo {
  id: number;
  name: string;
  description: string;
  price: string;
  specialPrice?: string;
  brand?: string;
  badge: string;
  image: string;
  buttonLabel: string;
}

export interface PromoBanner {
  id: number;
  title: string;
  image: string;
  buttonLabel: string;
}

export interface ProductsData {
  [category: string]: Product[];
}

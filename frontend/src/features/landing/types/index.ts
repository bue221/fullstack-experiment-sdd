import { ReactNode } from "react";

export interface Feature {
  icon: ReactNode;
  title: string;
  description: string;
  color: string;
  bgColor: string;
  image: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface Testimonial {
  name: string;
  role: string;
  company: string;
  content: string;
  avatar: string;
  rating: number;
}

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterLinks {
  producto: FooterLink[];
  recursos: FooterLink[];
  empresa: FooterLink[];
}


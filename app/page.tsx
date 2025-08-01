'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ShoppingBasket, MapPin, Phone, Clock, Star } from "lucide-react"
import Link from "next/link"

// Define types
interface Product {
  id: string;
  name: string;
  price: number;
  unit: string;
  description: string | null;
  image_url: string | null;
}

interface Testimonial {
    id: string;
    name: string;
    quote: string;
    role: string | null;
}

export default function CompanyProfilePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])

  useEffect(() => {
    const fetchData = async () => {
      // Fetch Products
      const { data: productsData, error: productsError } = await supabase.from('products').select('*').order('created_at', { ascending: true })
      if (productsError) console.error('Error fetching products:', productsError)
      else setProducts(productsData as Product[])

      // Fetch Testimonials
      const { data: testimonialsData, error: testimonialsError } = await supabase.from('testimonials').select('*').order('created_at', { ascending: true })
      if (testimonialsError) console.error('Error fetching testimonials:', testimonialsError)
      else setTestimonials(testimonialsData as Testimonial[])
    }

    fetchData()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-600">
              <ShoppingBasket className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold">Anugrah Sembako</span>
          </Link>
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="#products" className="text-sm font-medium hover:text-green-600 transition-colors">Produk</Link>
            <Link href="#testimonials" className="text-sm font-medium hover:text-green-600 transition-colors">Testimoni</Link>
            <Link href="#contact" className="text-sm font-medium hover:text-green-600 transition-colors">Kontak</Link>
            <Link href="/login" className="text-sm font-medium text-gray-500 hover:text-green-600 transition-colors">Admin</Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 md:py-32 bg-cover bg-center" style={{ backgroundImage: "url('/image.png')" }}>
        <div className="absolute inset-0 bg-black/60"></div>
        <div className="relative container px-4 md:px-6">
          <div className="flex flex-col items-center text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
              Selamat Datang di Toko <span className="text-green-400">Anugrah Sembako</span>
            </h1>
            <p className="text-lg text-gray-200 max-w-3xl mx-auto">
              Kami menyediakan berbagai macam kebutuhan pokok berkualitas dengan harga terjangkau untuk keluarga Anda. Belanja mudah dan hemat, hanya di Anugrah Sembako.
            </p>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-16 md:py-24">
        <div className="container px-4 md:px-6">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">Produk Kami</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Berikut adalah beberapa produk yang kami sediakan.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product) => (
              <Card key={product.id} className="overflow-hidden">
                <div className="relative w-full h-48 bg-gray-200">
                    <img 
                        src={product.image_url || '/placeholder.svg'} 
                        alt={product.name || 'Product image'} 
                        className="w-full h-full object-cover"
                    />
                </div>
                <CardHeader>
                  <CardTitle>{product.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-green-600 mb-2">
                    Rp{product.price.toLocaleString('id-ID')}
                    <span className="text-sm font-normal text-gray-500"> / {product.unit}</span>
                  </p>
                  <p className="text-gray-600">{product.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-16 md:py-24 bg-white">
        <div className="container px-4 md:px-6">
            <div className="text-center space-y-4 mb-12">
                <h2 className="text-3xl md:text-4xl font-bold">Apa Kata Mereka</h2>
                <p className="text-xl text-gray-600 max-w-2xl mx-auto">Testimoni dari para pelanggan setia kami.</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {testimonials.map((testimonial) => (
                    <Card key={testimonial.id}>
                        <CardContent className="pt-6">
                            <div className="flex mb-2">{[...Array(5)].map((_, i) => (<Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />))}</div>
                            <blockquote className="text-gray-600 italic mb-4">"{testimonial.quote}"</blockquote>
                            <div>
                                <p className="font-semibold">{testimonial.name}</p>
                                <p className="text-sm text-gray-500">{testimonial.role}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
      </section>

      {/* Contact & Info Section */}
      <section id="contact" className="py-16 md:py-24">
        <div className="container px-4 md:px-6">
            <div className="text-center space-y-4 mb-12">
                <h2 className="text-3xl md:text-4xl font-bold">Hubungi Kami</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8 text-center">
                <div className="flex flex-col items-center space-y-2">
                    <MapPin className="h-8 w-8 text-green-600"/>
                    <h3 className="font-semibold">Alamat</h3>
                    <p className="text-gray-600">Jl. Merdeka No. 123, Jakarta</p>
                </div>
                <div className="flex flex-col items-center space-y-2">
                    <Phone className="h-8 w-8 text-green-600"/>
                    <h3 className="font-semibold">Telepon</h3>
                    <p className="text-gray-600">0812-3456-7890</p>
                </div>
                <div className="flex flex-col items-center space-y-2">
                    <Clock className="h-8 w-8 text-green-600"/>
                    <h3 className="font-semibold">Jam Buka</h3>
                    <p className="text-gray-600">Senin - Sabtu: 08:00 - 20:00</p>
                </div>
            </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8">
        <div className="container px-4 md:px-6 text-center">
          <p className="text-sm text-gray-400">© {new Date().getFullYear()} Anugrah Sembako. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

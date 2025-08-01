'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"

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

export default function AdminPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  
  // State for products
  const [products, setProducts] = useState<Product[]>([])
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);

  // State for testimonials
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [isTestimonialDialogOpen, setIsTestimonialDialogOpen] = useState(false);
  const [isEditingTestimonial, setIsEditingTestimonial] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState<Testimonial | null>(null);


  useEffect(() => {
    const checkUserAndFetchData = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
      } else {
        setUser(session.user);
        fetchProducts();
        fetchTestimonials();
      }
    };

    checkUserAndFetchData();
  }, [router])

  // Product Functions
  const fetchProducts = async () => {
    const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false })
    if (error) console.error('Error fetching products:', error)
    else setProducts(data as Product[])
  }

  const handleProductFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const imageFile = formData.get('image') as File;
    let imageUrl = currentProduct?.image_url || null;

    // Handle image upload if a new file is selected
    if (imageFile && imageFile.size > 0) {
        const fileName = `${Date.now()}_${imageFile.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
            .from('product-images')
            .upload(fileName, imageFile);

        if (uploadError) {
            alert(`Error uploading image: ${uploadError.message}`);
            return;
        }

        // If updating, remove the old image from storage
        if (isEditingProduct && currentProduct?.image_url) {
            const oldFileName = currentProduct.image_url.split('/').pop();
            if (oldFileName) {
                await supabase.storage.from('product-images').remove([oldFileName]);
            }
        }

        // Get the new public URL
        const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(fileName);
        imageUrl = publicUrl;
    }

    const productData = {
      name: formData.get('name') as string,
      price: parseFloat(formData.get('price') as string),
      unit: formData.get('unit') as string,
      description: formData.get('description') as string,
      image_url: imageUrl,
    };

    const { error } = isEditingProduct && currentProduct
      ? await supabase.from('products').update(productData).eq('id', currentProduct.id)
      : await supabase.from('products').insert([productData]);

    if (error) alert(error.message);
    else {
      setIsProductDialogOpen(false);
      fetchProducts();
    }
  };

  const openNewProductDialog = () => {
    setIsEditingProduct(false);
    setCurrentProduct(null);
    setIsProductDialogOpen(true);
  };

  const openEditProductDialog = (product: Product) => {
    setIsEditingProduct(true);
    setCurrentProduct(product);
    setIsProductDialogOpen(true);
  };

  const handleDeleteProduct = async (productId: string) => {
    if (window.confirm('Are you sure?')) {
      // First, get the image url to delete it from storage
      const { data: product, error: fetchError } = await supabase
        .from('products')
        .select('image_url')
        .eq('id', productId)
        .single();

      if (fetchError) {
        alert(`Could not fetch product details: ${fetchError.message}`);
        return;
      }

      // Second, delete the database record
      const { error: deleteDbError } = await supabase.from('products').delete().eq('id', productId);
      if (deleteDbError) {
        alert(deleteDbError.message);
        return;
      }

      // Third, if there was an image, delete it from storage
      if (product.image_url) {
        const fileName = product.image_url.split('/').pop();
        if (fileName) {
            await supabase.storage.from('product-images').remove([fileName]);
        }
      }

      fetchProducts();
    }
  };

  // Testimonial Functions
  const fetchTestimonials = async () => {
    const { data, error } = await supabase.from('testimonials').select('*').order('created_at', { ascending: false });
    if (error) console.error('Error fetching testimonials:', error);
    else setTestimonials(data as Testimonial[]);
  };

  const handleTestimonialFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const testimonialData = {
        name: formData.get('name') as string,
        quote: formData.get('quote') as string,
        role: formData.get('role') as string,
    };

    const { error } = isEditingTestimonial && currentTestimonial
        ? await supabase.from('testimonials').update(testimonialData).eq('id', currentTestimonial.id)
        : await supabase.from('testimonials').insert([testimonialData]);

    if (error) alert(error.message);
    else {
        setIsTestimonialDialogOpen(false);
        fetchTestimonials();
    }
  };

  const openNewTestimonialDialog = () => {
    setIsEditingTestimonial(false);
    setCurrentTestimonial(null);
    setIsTestimonialDialogOpen(true);
  };

  const openEditTestimonialDialog = (testimonial: Testimonial) => {
    setIsEditingTestimonial(true);
    setCurrentTestimonial(testimonial);
    setIsTestimonialDialogOpen(true);
  };

  const handleDeleteTestimonial = async (testimonialId: string) => {
    if (window.confirm('Are you sure?')) {
        const { error } = await supabase.from('testimonials').delete().eq('id', testimonialId);
        if (error) alert(error.message);
        else fetchTestimonials();
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (!user) return <p className="text-center p-8">Loading...</p>;

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Admin Panel</CardTitle>
            <Button onClick={handleLogout} variant="outline">Logout</Button>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="products">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="products">Manage Products</TabsTrigger>
                <TabsTrigger value="testimonials">Manage Testimonials</TabsTrigger>
              </TabsList>
              <TabsContent value="products">
                <Card className="mt-4">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-lg">Product List</CardTitle>
                        <Button onClick={openNewProductDialog}>Add New Product</Button>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Unit</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {products.map((product) => (
                                <TableRow key={product.id}>
                                    <TableCell>
                                        <img 
                                            src={product.image_url || '/placeholder.svg'} 
                                            alt={product.name || 'Product image'} 
                                            className="w-12 h-12 object-cover rounded-md bg-gray-200"
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{product.name}</TableCell>
                                    <TableCell>Rp{product.price.toLocaleString('id-ID')}</TableCell>
                                    <TableCell>{product.unit}</TableCell>
                                    <TableCell className="text-right">
                                    <Button variant="outline" size="sm" className="mr-2" onClick={() => openEditProductDialog(product)}>Edit</Button>
                                    <Button variant="destructive" size="sm" onClick={() => handleDeleteProduct(product.id)}>Delete</Button>
                                    </TableCell>
                                </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="testimonials">
                <Card className="mt-4">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-lg">Testimonial List</CardTitle>
                        <Button onClick={openNewTestimonialDialog}>Add New Testimonial</Button>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Quote</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {testimonials.map((testimonial) => (
                                    <TableRow key={testimonial.id}>
                                        <TableCell className="font-medium">{testimonial.name}</TableCell>
                                        <TableCell className="max-w-xs truncate">{testimonial.quote}</TableCell>
                                        <TableCell>{testimonial.role}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="outline" size="sm" className="mr-2" onClick={() => openEditTestimonialDialog(testimonial)}>Edit</Button>
                                            <Button variant="destructive" size="sm" onClick={() => handleDeleteTestimonial(testimonial.id)}>Delete</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Product Dialog */}
      <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleProductFormSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="name">Product Name</Label>
              <Input id="name" name="name" defaultValue={currentProduct?.name} required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="price">Price</Label>
              <Input id="price" name="price" type="number" defaultValue={currentProduct?.price} required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="unit">Unit (e.g., kg, liter, pcs)</Label>
              <Input id="unit" name="unit" defaultValue={currentProduct?.unit} required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="description">Description</Label>
              <Input id="description" name="description" defaultValue={currentProduct?.description || ''} />
            </div>
            <div className="space-y-1">
                <Label htmlFor="image">Product Image</Label>
                <Input id="image" name="image" type="file" accept="image/*" />
                {isEditingProduct && currentProduct?.image_url && (
                    <div className="pt-2">
                        <p className="text-sm text-gray-500">Current image:</p>
                        <img src={currentProduct.image_url} alt={currentProduct.name || 'Product image'} className="w-20 h-20 object-cover rounded-md mt-1"/>
                    </div>
                )}
            </div>
            <Button type="submit" className="w-full">{isEditingProduct ? 'Save Changes' : 'Create Product'}</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Testimonial Dialog */}
      <Dialog open={isTestimonialDialogOpen} onOpenChange={setIsTestimonialDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEditingTestimonial ? 'Edit Testimonial' : 'Add New Testimonial'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleTestimonialFormSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="name">Customer Name</Label>
              <Input id="name" name="name" defaultValue={currentTestimonial?.name} required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="quote">Quote</Label>
              <Textarea id="quote" name="quote" defaultValue={currentTestimonial?.quote} required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="role">Role (e.g., Pelanggan Setia)</Label>
              <Input id="role" name="role" defaultValue={currentTestimonial?.role || ''} />
            </div>
            <Button type="submit" className="w-full">{isEditingTestimonial ? 'Save Changes' : 'Create Testimonial'}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { fetchManufacturers, fetchKits, createKit, updateKit } from "@/lib/api";
import { Kit, Manufacturer, KitCreateInput, BandaiAttributes, MotorAttributes } from "@/lib/types";

const formSchema = z.object({
  name: z.string().min(1, "Name is required"),
  manufacturer_id: z.coerce.number().min(1, "Manufacturer is required"),
  grade: z.string().min(1, "Grade is required"),
  scale: z.string().min(1, "Scale is required"),
  image_url: z.string().optional(),
  description: z.string().optional(),
  price: z.coerce.number().optional(),
  gallery_text: z.string().optional(),
  // Dynamic attributes
  series: z.string().optional(),
  version: z.string().optional(),
  skeleton_type: z.string().optional(),
  alloy_content: z.string().optional(),
});

interface KitFormProps {
  initialData?: Kit;
}

export function KitForm({ initialData }: KitFormProps) {
  const router = useRouter();
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [loading, setLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialData?.name || "",
      manufacturer_id: initialData?.manufacturer?.id || undefined,
      grade: initialData?.grade || "",
      scale: initialData?.scale || "",
      image_url: initialData?.image_url || "",
      description: initialData?.description || "",
      price: initialData?.price || undefined,
      gallery_text: Array.isArray(initialData?.attributes?.gallery) ? initialData.attributes.gallery.join("\n") : "",
      series: (initialData?.attributes as BandaiAttributes)?.series || "",
      version: (initialData?.attributes as BandaiAttributes)?.version || "",
      skeleton_type: (initialData?.attributes as BandaiAttributes)?.skeleton_type || "",
      alloy_content: (initialData?.attributes as MotorAttributes)?.alloy_content || "",
    },
  });

  const manufacturerId = form.watch("manufacturer_id");
  const selectedManufacturer = manufacturers.find((m) => m.id === manufacturerId);

  useEffect(() => {
    const init = async () => {
      try {
        const [mans] = await Promise.all([
            fetchManufacturers()
        ]);
        setManufacturers(mans);
      } catch (error) {
        toast.error("Failed to load dependency data");
      }
    };
    init();
  }, []);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true);
    try {
      const attributes: Record<string, unknown> = initialData?.attributes ? { ...initialData.attributes } : {};
      
      if (selectedManufacturer?.type === 'BANDAI') {
          if (values.series) attributes.series = values.series;
          if (values.version) attributes.version = values.version;
          if (values.skeleton_type) attributes.skeleton_type = values.skeleton_type;
      } else if (selectedManufacturer?.type === 'MOTOR_NUCLEAR') {
          if (values.alloy_content) attributes.alloy_content = values.alloy_content;
      }

      if (values.gallery_text !== undefined) {
          attributes.gallery = values.gallery_text.split('\n').map(s => s.trim()).filter(Boolean);
      }

      const payload: KitCreateInput = {
          name: values.name,
          manufacturer_id: values.manufacturer_id,
          grade: values.grade,
          scale: values.scale,
          image_url: values.image_url,
          description: values.description,
          price: values.price,
          attributes: attributes,
      };

      if (initialData) {
          await updateKit(initialData.id, payload);
          toast.success("Kit updated");
      } else {
          await createKit(payload);
          toast.success("Kit created");
      }
      router.push("/admin/kits");
      router.refresh();
    } catch (error) {
      toast.error("Operation failed");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-3xl">
         {initialData?.attributes && 'product_id' in initialData.attributes && (
           <div className="bg-muted/50 p-4 rounded-md border flex items-center justify-between">
             <div>
               <h3 className="text-sm font-medium text-muted-foreground">Product ID (Data Governance Key)</h3>
               <p className="text-lg font-mono mt-1">{initialData.attributes.product_id as string}</p>
             </div>
             <Button 
               type="button" 
               variant="outline" 
               size="sm"
               onClick={() => {
                 navigator.clipboard.writeText(initialData.attributes.product_id as string);
                 toast.success("Product ID copied to clipboard");
               }}
             >
               Copy ID
             </Button>
           </div>
         )}
         <FormField
          control={form.control}
          name="manufacturer_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Manufacturer</FormLabel>
              <Select onValueChange={(val) => field.onChange(Number(val))} value={field.value ? String(field.value) : undefined}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select manufacturer" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {manufacturers.map((m) => (
                    <SelectItem key={m.id} value={String(m.id)}>
                      {m.name} ({m.type})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        {selectedManufacturer?.type === 'BANDAI' && (
            <div className="border p-4 rounded-md space-y-4 bg-muted/20">
                <h3 className="font-medium">Bandai Attributes</h3>
                <div className="grid grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="series"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Series (e.g. UC, Seed)</FormLabel>
                                <FormControl><Input {...field} placeholder="Mobile Suit Gundam SEED" /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="version"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Version (e.g. Ver.Ka)</FormLabel>
                                <FormControl><Input {...field} placeholder="Ver.RM" /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="skeleton_type"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Skeleton Type (e.g. Freedom 2.0 Frame)</FormLabel>
                                <FormControl><Input {...field} placeholder="Freedom 2.0 Frame" /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
            </div>
        )}

        {selectedManufacturer?.type === 'MOTOR_NUCLEAR' && (
            <div className="border p-4 rounded-md space-y-4 bg-muted/20">
                <h3 className="font-medium">Motor Nuclear Attributes</h3>
                <div className="grid grid-cols-1 gap-4">
                    <FormField
                        control={form.control}
                        name="alloy_content"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Alloy Content</FormLabel>
                                <FormControl><Input {...field} placeholder="e.g. High, 200g" /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
            </div>
        )}

        <div className="grid grid-cols-2 gap-4">
            <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="grade" render={({ field }) => (
                <FormItem><FormLabel>Grade</FormLabel><FormControl><Input {...field} placeholder="MG, RG, PG" /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="scale" render={({ field }) => (
                <FormItem><FormLabel>Scale</FormLabel><FormControl><Input {...field} placeholder="1/100, 1/144" /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="price" render={({ field }) => (
                <FormItem><FormLabel>Price</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
        </div>
        <FormField control={form.control} name="image_url" render={({ field }) => (
            <FormItem><FormLabel>Image URL</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="description" render={({ field }) => (
            <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <FormField control={form.control} name="gallery_text" render={({ field }) => (
            <FormItem>
                <FormLabel>Gallery Image URLs (One per line)</FormLabel>
                <FormControl><Textarea {...field} rows={5} placeholder="http://example.com/image1.jpg&#10;http://example.com/image2.jpg" /></FormControl>
                <FormMessage />
            </FormItem>
        )} />

        <div className="flex justify-end gap-4">
            <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save Kit"}</Button>
        </div>
      </form>
    </Form>
  );
}

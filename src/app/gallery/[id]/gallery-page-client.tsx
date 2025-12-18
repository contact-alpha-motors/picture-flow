"use client";

import { useState } from "react";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Button } from "@/components/ui/button";
import {
  Camera,
  Download,
  ShieldCheck,
  ShoppingCart,
  Check,
  X,
} from "lucide-react";
import {
  Card,
  CardContent
} from "@/components/ui/card";
import Link from "next/link";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";

const mediaItems = PlaceHolderImages.filter(p => p.id.startsWith("wedding-")).map(p => ({...p, price: 3000}));

export default function GalleryPageClient({ params }: { params: { id: string } }) {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [isPurchased, setIsPurchased] = useState(false);
  const eventName = "Mariage Johnson & Lee";

  const handleSelect = (id: string, isChecked: boolean) => {
    if (isChecked) {
      setSelectedItems((prev) => [...prev, id]);
    } else {
      setSelectedItems((prev) => prev.filter((itemId) => itemId !== id));
    }
  };

  const totalCost = selectedItems.length * 3000;

  const handlePurchase = () => {
    setIsPurchased(true);
    toast({
      title: "Achat réussi !",
      description: "Vous pouvez maintenant télécharger vos photos.",
    });
  };

  const handleDownload = (imageUrl: string) => {
    // In a real app, this would trigger a secure download.
    window.open(imageUrl, '_blank');
  };

  return (
    <div className="min-h-screen bg-secondary">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Camera className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold font-headline hidden sm:inline">FOLD Production</span>
          </Link>
          <div className="text-center">
            <h1 className="text-lg font-semibold font-headline">{eventName}</h1>
            <p className="text-sm text-muted-foreground">ID de l'événement: {params.id}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              <span className="font-bold">{selectedItems.length}</span>
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button disabled={selectedItems.length === 0}>
                  Payer ({totalCost.toLocaleString('fr')} FCFA)
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-headline">Confirmez votre achat</AlertDialogTitle>
                  <AlertDialogDescription>
                    Vous êtes sur le point d'acheter {selectedItems.length} article(s) pour un total de {totalCost.toLocaleString('fr')} FCFA.
                    Après l'achat, les filigranes seront supprimés et vous pourrez télécharger les fichiers en haute résolution.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={handlePurchase}>Confirmer l'achat</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {mediaItems.map((item) => {
            const isSelected = selectedItems.includes(item.id);
            return (
              <Card key={item.id} className="overflow-hidden group relative">
                <CardContent className="p-0">
                  <div className="relative aspect-[3/2] w-full overflow-hidden">
                    <Image
                      src={item.imageUrl}
                      alt={item.description}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      data-ai-hint={item.imageHint}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  </div>
                  {!isPurchased && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none">
                      <ShieldCheck className="w-16 h-16 text-white/50" />
                      <p className="absolute bottom-2 left-2 text-xs text-white/70 font-bold">FOLD Production</p>
                    </div>
                  )}

                  <div className="absolute top-2 right-2">
                     {!isPurchased ? (
                        <div className="flex items-center bg-black/50 p-2 rounded-lg">
                            <label htmlFor={`select-${item.id}`} className="flex items-center gap-2 cursor-pointer">
                                <Checkbox
                                    id={`select-${item.id}`}
                                    checked={isSelected}
                                    onCheckedChange={(checked) => handleSelect(item.id, !!checked)}
                                    className="border-white text-primary data-[state=checked]:bg-primary"
                                />
                                <span className="text-white font-bold text-sm">{item.price.toLocaleString('fr')} FCFA</span>
                            </label>
                        </div>
                     ) : (
                        <Button size="sm" onClick={() => handleDownload(item.imageUrl)}>
                            <Download className="mr-2 h-4 w-4" />
                            Télécharger
                        </Button>
                     )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
}

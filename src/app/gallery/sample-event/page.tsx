
'use client';

import { useState, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Camera,
  Download,
  ShieldCheck,
  ShoppingCart,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { Checkbox } from '@/components/ui/checkbox';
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
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const sampleMediaItems = PlaceHolderImages.filter(p => p.id.startsWith('wedding-')).map(p => ({
    id: p.id,
    url: p.imageUrl,
    description: p.description,
    imageHint: p.imageHint,
    price: 3000,
}));


const sampleEvent = {
    name: "Exemple de Galerie de Mariage",
    pricePerPhoto: 3000,
}

export default function SampleGalleryPage() {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [purchasedItems, setPurchasedItems] = useState<string[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const { toast } = useToast();

  const handleSelect = (id: string, isChecked: boolean) => {
    if (isChecked) {
      setSelectedItems((prev) => [...prev, id]);
    } else {
      setSelectedItems((prev) => prev.filter((itemId) => itemId !== id));
    }
  };

  const totalCost = selectedItems.length * sampleEvent.pricePerPhoto;

  const handlePurchase = () => {
    setPurchasedItems(prev => [...new Set([...prev, ...selectedItems])]);
    setSelectedItems([]);
    toast({
      title: 'Achat réussi !',
      description: 'Vous pouvez maintenant télécharger vos photos.',
    });
  };

  const handleDownload = (imageUrl: string) => {
    window.open(imageUrl, '_blank');
  };

  const showNextImage = useCallback(() => {
    if (selectedImageIndex !== null) {
      setSelectedImageIndex((prev) => (prev! + 1) % sampleMediaItems.length);
    }
  }, [selectedImageIndex]);

  const showPrevImage = useCallback(() => {
    if (selectedImageIndex !== null) {
      setSelectedImageIndex((prev) => (prev! - 1 + sampleMediaItems.length) % sampleMediaItems.length);
    }
  }, [selectedImageIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedImageIndex === null) return;
      if (e.key === 'ArrowRight') showNextImage();
      if (e.key === 'ArrowLeft') showPrevImage();
      if (e.key === 'Escape') setSelectedImageIndex(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImageIndex, showNextImage, showPrevImage]);

  const handleAddToCartFromLightbox = (itemId: string) => {
    if (!selectedItems.includes(itemId)) {
      setSelectedItems(prev => [...prev, itemId]);
      toast({
        title: 'Ajouté au panier !',
        description: 'La photo a été ajoutée à votre panier de sélection.'
      });
    }
  };

  const currentImage = selectedImageIndex !== null ? sampleMediaItems[selectedImageIndex] : null;
  const isCurrentImagePurchased = currentImage ? purchasedItems.includes(currentImage.id) : false;
  const isCurrentImageInCart = currentImage ? selectedItems.includes(currentImage.id) : false;


  return (
    <div className="min-h-screen bg-secondary">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
                <Link href="/" className="flex items-center gap-2">
                    <Camera className="h-6 w-6 text-primary" />
                    <span className="text-xl font-bold font-headline hidden sm:inline">FOLD Production</span>
                </Link>
                <div className="text-center">
                    <h1 className="text-lg font-semibold font-headline">{sampleEvent.name}</h1>
                    <p className="text-sm text-muted-foreground">ID de l'événement: sample-event</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                    <ShoppingCart className="h-5 w-5" />
                    <span className="font-bold">{selectedItems.length}</span>
                    </div>

                    <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button disabled={selectedItems.length === 0} size="sm">
                        Payer ({totalCost.toLocaleString('fr-FR')} FCFA)
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle className="font-headline">Confirmez votre achat</AlertDialogTitle>
                        <AlertDialogDescription>
                            Vous êtes sur le point d'acheter {selectedItems.length} article(s) pour un total de {totalCost.toLocaleString('fr-FR')} FCFA.
                            Ceci est une démo. Aucune transaction réelle n'aura lieu.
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
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4">
          {sampleMediaItems.map((item, index) => {
            const isSelected = selectedItems.includes(item.id);
            const isPurchased = purchasedItems.includes(item.id);
            
            return (
              <Card key={item.id} className="overflow-hidden group relative">
                <CardContent className="p-0">
                  <div className="relative aspect-[3/2] w-full overflow-hidden cursor-pointer" onClick={() => setSelectedImageIndex(index)}>
                    <Image
                      src={item.url}
                      alt={item.description || 'Event Media'}
                      fill
                      className={`object-cover transition-transform duration-300 ${!isPurchased ? 'group-hover:scale-105' : ''}`}
                      data-ai-hint={item.imageHint}
                      sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                     {!isPurchased && (
                        <div 
                          className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none transition-opacity duration-300 group-hover:bg-black/20"
                        >
                          <ShieldCheck className="w-12 h-12 md:w-16 md:h-16 text-white/50" />
                          <p className="absolute bottom-2 left-2 text-xs text-white/70 font-bold">FOLD Production</p>
                        </div>
                      )}
                  </div>

                  <div className="absolute top-2 right-2 z-10">
                     {isPurchased ? (
                        <Button size="sm" onClick={(e) => { e.stopPropagation(); handleDownload(item.url);}}>
                            <Download className="mr-0 sm:mr-2 h-4 w-4" />
                            <span className="hidden sm:inline">Télécharger</span>
                        </Button>
                     ) : (
                        <div className="flex items-center bg-black/50 p-1 sm:p-2 rounded-lg backdrop-blur-sm">
                            <label htmlFor={`select-${item.id}`} className="flex items-center gap-2 cursor-pointer">
                                <Checkbox
                                    id={`select-${item.id}`}
                                    checked={isSelected}
                                    onCheckedChange={(checked) => handleSelect(item.id, !!checked)}
                                    className="border-white text-primary data-[state=checked]:bg-primary"
                                />
                                <span className="text-white font-bold text-xs sm:text-sm">{(item.price || 0).toLocaleString('fr-FR')} FCFA</span>
                            </label>
                        </div>
                     )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>

       {selectedImageIndex !== null && currentImage && (
        <Dialog open={selectedImageIndex !== null} onOpenChange={() => setSelectedImageIndex(null)}>
          <DialogContent className="max-w-5xl w-full h-[95vh] p-0 bg-transparent border-none flex flex-col items-center justify-center">
            <div className="relative w-full h-full">
              <Image
                  src={currentImage.url}
                  alt={currentImage.description || 'Event Media'}
                  fill
                  className="object-contain w-full h-full rounded-lg"
              />
            </div>
             <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 text-white bg-black/50 hover:bg-black/75 hover:text-white z-20"
              onClick={() => setSelectedImageIndex(null)}
            >
              <X className="h-6 w-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-2 top-1/2 -translate-y-1/2 text-white bg-black/50 hover:bg-black/75 hover:text-white z-20"
              onClick={(e) => { e.stopPropagation(); showPrevImage(); }}
            >
              <ChevronLeft className="h-8 w-8" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-white bg-black/50 hover:bg-black/75 hover:text-white z-20"
              onClick={(e) => { e.stopPropagation(); showNextImage(); }}
            >
              <ChevronRight className="h-8 w-8" />
            </Button>
            <div className="absolute bottom-4 z-20 flex items-center gap-4">
                <div className="text-white bg-black/50 p-2 rounded-md">
                    <p className="font-bold">{currentImage.description || "Photo"}</p>
                    <p className="text-sm">{(currentImage.price || 0).toLocaleString('fr-FR')} FCFA</p>
                </div>
              {isCurrentImagePurchased ? (
                  <Button size="lg" onClick={() => handleDownload(currentImage.url)}>
                      <Download className="mr-2 h-4 w-4" />
                      Télécharger
                  </Button>
              ) : (
                  <Button size="lg" onClick={() => handleAddToCartFromLightbox(currentImage.id)} disabled={isCurrentImageInCart}>
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      {isCurrentImageInCart ? 'Déjà au panier' : 'Ajouter au panier'}
                  </Button>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

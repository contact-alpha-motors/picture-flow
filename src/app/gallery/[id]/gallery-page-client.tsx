
'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import {
  Camera,
  Download,
  Loader,
  ShieldCheck,
  ShoppingCart,
  X,
  ChevronLeft,
  ChevronRight,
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
import { useCollection, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { useParams } from 'next/navigation';

type EventData = {
  name: string;
  photographerId: string;
  pricePerPhoto: number;
};

const mediaItems = PlaceHolderImages.filter((p) => p.id.startsWith('wedding-')).map((p) => ({ ...p, price: 3000, purchased: false }));

export default function GalleryPageClient() {
  const params = useParams<{ id: string }>();
  const { id: eventId } = params;

  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [purchasedItems, setPurchasedItems] = useState<string[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);

  const { toast } = useToast();
  const firestore = useFirestore();

  const event = { name: 'Mariage Johnson & Lee', pricePerPhoto: 3000 };
  const isLoadingEvent = false;
  
  const showNextImage = useCallback(() => {
    if (selectedImageIndex !== null) {
      setSelectedImageIndex((prev) => (prev! + 1) % mediaItems.length);
    }
  }, [selectedImageIndex]);

  const showPrevImage = useCallback(() => {
    if (selectedImageIndex !== null) {
      setSelectedImageIndex((prev) => (prev! - 1 + mediaItems.length) % mediaItems.length);
    }
  }, [selectedImageIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedImageIndex === null) return;
      if (e.key === 'ArrowRight') {
        showNextImage();
      } else if (e.key === 'ArrowLeft') {
        showPrevImage();
      } else if (e.key === 'Escape') {
        setSelectedImageIndex(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedImageIndex, showNextImage, showPrevImage]);


  const handleSelect = (id: string, isChecked: boolean) => {
    if (isChecked) {
      setSelectedItems((prev) => [...prev, id]);
    } else {
      setSelectedItems((prev) => prev.filter((itemId) => itemId !== id));
    }
  };

  const totalCost = selectedItems.length * (event?.pricePerPhoto || 0);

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

  const handleAddToCartFromLightbox = (itemId: string) => {
    if (!selectedItems.includes(itemId)) {
      setSelectedItems(prev => [...prev, itemId]);
      toast({
        title: 'Ajouté au panier !',
        description: 'La photo a été ajoutée à votre panier de sélection.'
      });
    }
    // La modale reste ouverte pour permettre de continuer la sélection.
  };

  if (isLoadingEvent) {
    return <div className="flex h-screen items-center justify-center"><Loader className="h-8 w-8 animate-spin" /></div>;
  }
  
  const currentImage = selectedImageIndex !== null ? mediaItems[selectedImageIndex] : null;
  const isCurrentImagePurchased = currentImage ? purchasedItems.includes(currentImage.id) : false;
  const isCurrentImageInCart = currentImage ? selectedItems.includes(currentImage.id) : false;


  return (
    <div className="min-h-screen bg-secondary">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Camera className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold font-headline hidden sm:inline">FOLD Production</span>
          </Link>
          <div className="text-center">
            <h1 className="text-lg font-semibold font-headline">{event?.name || 'Galerie'}</h1>
            <p className="text-sm text-muted-foreground">ID de l'événement: {eventId}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              <span className="font-bold">{selectedItems.length}</span>
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button disabled={selectedItems.length === 0 || !event}>
                  Payer ({totalCost.toLocaleString('fr-FR')} FCFA)
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-headline">Confirmez votre achat</AlertDialogTitle>
                  <AlertDialogDescription>
                    Vous êtes sur le point d'acheter {selectedItems.length} article(s) pour un total de {totalCost.toLocaleString('fr-FR')} FCFA.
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
      {mediaItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {mediaItems.map((item, index) => {
            const isSelected = selectedItems.includes(item.id);
            const isPurchased = purchasedItems.includes(item.id);
            
            return (
              <Card key={item.id} className="overflow-hidden group relative">
                <CardContent className="p-0">
                  <div className="relative aspect-[3/2] w-full overflow-hidden cursor-pointer" onClick={() => setSelectedImageIndex(index)}>
                    <Image
                      src={item.imageUrl}
                      alt={item.description}
                      fill
                      className={`object-cover transition-transform duration-300 ${!isPurchased ? 'group-hover:scale-105' : ''}`}
                      data-ai-hint={item.imageHint}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                     {!isPurchased && (
                        <div 
                          className="absolute inset-0 bg-black/40 flex items-center justify-center pointer-events-none transition-opacity duration-300 group-hover:bg-black/20"
                        >
                          <ShieldCheck className="w-16 h-16 text-white/50" />
                          <p className="absolute bottom-2 left-2 text-xs text-white/70 font-bold">FOLD Production</p>
                        </div>
                      )}
                  </div>

                  <div className="absolute top-2 right-2 z-10">
                     {isPurchased ? (
                        <Button size="sm" onClick={(e) => { e.stopPropagation(); handleDownload(item.imageUrl);}}>
                            <Download className="mr-2 h-4 w-4" />
                            Télécharger
                        </Button>
                     ) : (
                        <div className="flex items-center bg-black/50 p-2 rounded-lg backdrop-blur-sm">
                            <label htmlFor={`select-${item.id}`} className="flex items-center gap-2 cursor-pointer">
                                <Checkbox
                                    id={`select-${item.id}`}
                                    checked={isSelected}
                                    onCheckedChange={(checked) => handleSelect(item.id, !!checked)}
                                    className="border-white text-primary data-[state=checked]:bg-primary"
                                />
                                <span className="text-white font-bold text-sm">{(event?.pricePerPhoto || 0).toLocaleString('fr-FR')} FCFA</span>
                            </label>
                        </div>
                     )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
        ) : (
         <div className="text-center py-24 text-muted-foreground">
            <Camera className="mx-auto h-12 w-12 mb-4" />
            <p className="text-lg">Les médias pour cet événement ne sont pas encore disponibles.</p>
            <p>Revenez bientôt !</p>
        </div>
        )}
      </main>

       {selectedImageIndex !== null && currentImage && (
        <Dialog open={selectedImageIndex !== null} onOpenChange={() => setSelectedImageIndex(null)}>
          <DialogContent className="max-w-5xl h-auto max-h-[95vh] p-0 bg-transparent border-none flex flex-col items-center justify-center">
            <div className="relative w-full h-auto">
              <Image
                  src={currentImage.imageUrl}
                  alt={currentImage.description}
                  width={1600}
                  height={1200}
                  className="object-contain w-full h-auto max-h-[80vh] rounded-lg"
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
            <div className="absolute bottom-4 z-20">
              {isCurrentImagePurchased ? (
                  <Button size="lg" onClick={() => handleDownload(currentImage.imageUrl)}>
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

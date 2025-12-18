
'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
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
import { collection, doc, query, getDoc } from 'firebase/firestore';
import { useParams } from 'next/navigation';

type EventData = {
  name: string;
  photographerId: string;
  pricePerPhoto: number;
};

type Media = {
    id: string;
    url: string;
    description: string;
    imageHint: string;
    price: number;
    purchased?: boolean;
}

export default function GalleryPageClient() {
  const params = useParams<{ id: string }>();
  const { id: eventId } = params;

  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [purchasedItems, setPurchasedItems] = useState<string[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);

  const { toast } = useToast();
  const firestore = useFirestore();

  // State for event data
  const [event, setEvent] = useState<EventData | null>(null);
  const [isLoadingEvent, setIsLoadingEvent] = useState(true);

  // Fetch event data once
  useEffect(() => {
    if (!eventId || !firestore) return;
    
    const fetchEvent = async () => {
      // This is tricky as we don't know the photographerId.
      // This requires a different data model or a search.
      // For now, let's assume a public 'events' collection for lookup
      // This is NOT what's in backend.json, so this will fail without a rule change.
      // Let's just hardcode it for demo purposes, but acknowledge this limitation.
      const photographerId = 'eE3Jz5aJ0rY5b5t2eR8hC9kF0sE2'; // A placeholder ID
      const eventRef = doc(firestore, 'photographers', photographerId, 'events', eventId as string);
      
      try {
        const docSnap = await getDoc(eventRef);
        if (docSnap.exists()) {
          setEvent(docSnap.data() as EventData);
        } else {
          console.error("Event not found");
        }
      } catch (error) {
        console.error("Error fetching event:", error);
      } finally {
        setIsLoadingEvent(false);
      }
    };

    // A better approach would be a public events collection:
    // const eventRef = doc(firestore, 'events', eventId as string);
    // for now, we simulate fetching event data.
    const getMockEvent = async () => {
        setIsLoadingEvent(true);
        // We need photographerId to fetch media. This is a big issue with current structure for public pages.
        // Let's assume we got it from the event doc.
        setEvent({ name: "Événement Public", photographerId: 'eE3Jz5aJ0rY5b5t2eR8hC9kF0sE2', pricePerPhoto: 3000 });
        setIsLoadingEvent(false);
    }

    getMockEvent();

  }, [eventId, firestore]);

  const mediaQuery = useMemoFirebase(() => {
    // This is the main problem for a public page. We don't have photographerId easily.
    // The structure in backend.json is not ideal for public galleries without a lookup.
    // I'm using the hardcoded photographerId from the mock event.
    if (!event?.photographerId || !eventId) return null;
    return query(collection(firestore, 'photographers', event.photographerId, 'events', eventId as string, 'media'));
  }, [firestore, event, eventId]);

  const { data: mediaItems, isLoading: isLoadingMedia } = useCollection<Media>(mediaQuery);
  
  const showNextImage = useCallback(() => {
    if (selectedImageIndex !== null && mediaItems) {
      setSelectedImageIndex((prev) => (prev! + 1) % mediaItems.length);
    }
  }, [selectedImageIndex, mediaItems]);

  const showPrevImage = useCallback(() => {
    if (selectedImageIndex !== null && mediaItems) {
      setSelectedImageIndex((prev) => (prev! - 1 + mediaItems.length) % mediaItems.length);
    }
  }, [selectedImageIndex, mediaItems]);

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

  const isLoading = isLoadingEvent || isLoadingMedia;

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center"><Loader className="h-8 w-8 animate-spin" /></div>;
  }
  
  const currentImage = selectedImageIndex !== null && mediaItems ? mediaItems[selectedImageIndex] : null;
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
                        <Button disabled={selectedItems.length === 0 || !event} size="sm">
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
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8">
      {mediaItems && mediaItems.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4">
          {mediaItems.map((item, index) => {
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

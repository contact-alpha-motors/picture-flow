
'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  ChevronLeft,
  ChevronRight,
  UploadCloud,
  Loader,
  Camera,
  X,
  Trash2,
  ArrowLeft,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { useDoc, useFirestore, useMemoFirebase, useCollection } from '@/firebase';
import { doc, collection, query, addDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useParams, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';


type Media = {
    id: string;
    url: string;
    description: string;
    imageHint: string;
    name: string;
    uploadDate: any;
    isPlaceholder?: boolean;
}

// Helper function to get local media
const getLocalMedia = (eventId: string): Media[] => {
    if (typeof window === 'undefined') return [];
    const localMediaJson = localStorage.getItem(`media_${eventId}`);
    return localMediaJson ? JSON.parse(localMediaJson) : [];
}

// Helper function to save local media
const saveLocalMedia = (eventId: string, media: Media[]) => {
    if (typeof window === 'undefined') return;
    const placeholderMedia = media.filter(m => m.isPlaceholder);
    localStorage.setItem(`media_${eventId}`, JSON.stringify(placeholderMedia));
}


export default function EventGalleryManagementPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const eventId = params.id;
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [allMediaItems, setAllMediaItems] = useState<Media[]>([]);

  const firestore = useFirestore();

  const eventRef = useMemoFirebase(() => {
    if (!eventId) return null;
    return doc(firestore, 'events', eventId);
  }, [firestore, eventId]);

  const { data: event, isLoading: isLoadingEvent } = useDoc<{ name: string }>(eventRef);

  const mediaQuery = useMemoFirebase(() => {
    if (!eventId) return null;
    return query(collection(firestore, 'events', eventId, 'media'));
  }, [firestore, eventId]);

  const { data: firestoreMedia, isLoading: isLoadingMedia } = useCollection<Omit<Media, 'isPlaceholder'>>(mediaQuery);

  // Combine firestore and local media
  useEffect(() => {
    if (isLoadingMedia || !eventId) return;
    
    const localMedia = getLocalMedia(eventId);
    const combined = [
      ...(firestoreMedia || []).map(m => ({...m, isPlaceholder: false})),
      ...localMedia
    ].filter((v,i,a)=>a.findIndex(t=>(t.id === v.id))===i); // remove duplicates

    setAllMediaItems(combined);

  }, [firestoreMedia, isLoadingMedia, eventId]);


  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0 || !eventId) return;

    const newMediaPromises = Array.from(files).map(file => {
      return new Promise<Media>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const newMediaItem: Media = {
            id: uuidv4(),
            url: e.target?.result as string,
            description: file.name,
            name: file.name,
            imageHint: 'placeholder image',
            uploadDate: new Date().toISOString(),
            isPlaceholder: true
          };
          resolve(newMediaItem);
        };
        reader.readAsDataURL(file);
      });
    });
    
    Promise.all(newMediaPromises).then(newMediaItems => {
        setAllMediaItems(currentMedia => {
            const updatedMedia = [...currentMedia, ...newMediaItems];
            saveLocalMedia(eventId, updatedMedia);
            return updatedMedia;
        });
        toast({
            title: `${newMediaItems.length} photo(s) ajouté(s)`,
            description: "Ceci est une simulation. Les photos ne sont pas envoyées au serveur."
        });
    });

    // Reset file input
    if(fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };


  const showNextImage = useCallback(() => {
    if (selectedImageIndex !== null && allMediaItems) {
      setSelectedImageIndex((prev) => (prev! + 1) % allMediaItems.length);
    }
  }, [selectedImageIndex, allMediaItems]);

  const showPrevImage = useCallback(() => {
    if (selectedImageIndex !== null && allMediaItems) {
      setSelectedImageIndex((prev) => (prev! - 1 + allMediaItems.length) % allMediaItems.length);
    }
  }, [selectedImageIndex, allMediaItems]);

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

  const isLoading = isLoadingEvent || isLoadingMedia;

  if (isLoading && allMediaItems.length === 0) {
    return <div className="flex h-full w-full items-center justify-center"><Loader className="h-8 w-8 animate-spin" /></div>;
  }
  
  return (
    <div className="flex flex-col gap-8">
       <div>
        <Button variant="ghost" onClick={() => router.back()} className="mb-2 -ml-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour aux détails
        </Button>
        <h1 className="text-3xl font-bold font-headline">Gestion de la galerie : {event?.name}</h1>
        <p className="text-muted-foreground">
          Gérez, téléchargez et prévisualisez les médias pour cet événement.
        </p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle className="font-headline">Télécharger de nouveaux médias</CardTitle>
            <CardDescription>Ajoutez des photos à votre événement. Les fichiers sont stockés localement pour la démo.</CardDescription>
        </CardHeader>
        <CardContent>
            <div 
                className="flex items-center justify-center w-full relative group"
                onClick={() => fileInputRef.current?.click()}
            >
                <div className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer hover:bg-secondary/50 transition-colors">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                        <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Cliquez pour télécharger</span> ou glissez-déposez</p>
                        <p className="text-xs text-muted-foreground">PNG, JPG (MAX. 800x400px)</p>
                    </div>
                </div>
            </div>
            <input 
                type="file" 
                ref={fileInputRef} 
                multiple 
                accept="image/png, image/jpeg"
                className="hidden" 
                onChange={handleFileSelect}
            />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle className="font-headline">Médias de l'événement</CardTitle>
            <CardDescription>{allMediaItems?.length || 0} médias trouvés.</CardDescription>
        </CardHeader>
        <CardContent>
            {allMediaItems && allMediaItems.length > 0 ? (
                 <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                 {allMediaItems.map((item, index) => (
                     <div 
                         key={item.id} 
                         className="aspect-square relative group overflow-hidden rounded-md cursor-pointer"
                         onClick={() => setSelectedImageIndex(index)}
                     >
                     <Image
                         src={item.url}
                         alt={item.description || 'Media'}
                         fill
                         className="object-cover transition-transform duration-300 group-hover:scale-110"
                         data-ai-hint={item.imageHint}
                         sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                     />
                      {item.isPlaceholder && (
                          <div className="absolute top-1 left-1 bg-primary text-primary-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                            DEMO
                          </div>
                      )}
                     <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                     </div>
                 ))}
                 </div>
            ) : (
                 <div className="text-center py-12 text-muted-foreground">
                    <Camera className="mx-auto h-12 w-12 mb-4" />
                    <p>Aucun média n'a encore été téléchargé pour cet événement.</p>
                </div>
            )}
        </CardContent>
      </Card>
      

      {selectedImageIndex !== null && allMediaItems && allMediaItems[selectedImageIndex] && (
        <Dialog open={selectedImageIndex !== null} onOpenChange={(isOpen) => !isOpen && setSelectedImageIndex(null)}>
          <DialogContent className="max-w-5xl h-full max-h-[95vh] p-0 bg-transparent border-none flex items-center justify-center">
            <Image
              src={allMediaItems[selectedImageIndex].url}
              alt={allMediaItems[selectedImageIndex].description || 'Media'}
              width={1600}
              height={1200}
              className="object-contain max-w-full max-h-[90vh] rounded-lg"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 text-white bg-black/50 hover:bg-black/75 hover:text-white z-10"
              onClick={() => setSelectedImageIndex(null)}
            >
              <X className="h-6 w-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-black/50 hover:bg-black/75 hover:text-white"
              onClick={(e) => { e.stopPropagation(); showPrevImage(); }}
            >
              <ChevronLeft className="h-8 w-8" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-black/50 hover:bg-black/75 hover:text-white"
              onClick={(e) => { e.stopPropagation(); showNextImage(); }}
            >
              <ChevronRight className="h-8 w-8" />
            </Button>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

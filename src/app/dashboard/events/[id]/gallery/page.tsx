
'use client';

import { useState, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  ChevronLeft,
  ChevronRight,
  UploadCloud,
  X,
  Loader,
  Camera,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { useAuth, useDoc, useFirestore, useMemoFirebase, useCollection, useStorage } from '@/firebase';
import { doc, collection, query, serverTimestamp } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useParams } from 'next/navigation';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

type Media = {
    id: string;
    url: string;
    description: string;
    imageHint: string;
    name: string;
    uploadDate: any;
}

export default function EventGalleryManagementPage() {
  const params = useParams<{ id: string }>();
  const eventId = params.id;
  const { toast } = useToast();

  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [isUploading, setIsUploading] = useState(false);

  const auth = useAuth();
  const firestore = useFirestore();
  const storage = useStorage();

  const eventRef = useMemoFirebase(() => {
    if (!auth.currentUser || !eventId) return null;
    return doc(firestore, 'photographers', auth.currentUser.uid, 'events', eventId);
  }, [firestore, auth.currentUser, eventId]);

  const { data: event, isLoading: isLoadingEvent } = useDoc<{ name: string, photographerId: string, pricePerPhoto: number }>(eventRef);

  const mediaQuery = useMemoFirebase(() => {
    if (!event?.photographerId || !eventId) return null;
    return query(collection(firestore, 'photographers', event.photographerId, 'events', eventId, 'media'));
  }, [firestore, event, eventId]);

  const { data: mediaItems, isLoading: isLoadingMedia } = useCollection<Media>(mediaQuery);


  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (!auth.currentUser || !eventId || !event) return;

    setIsUploading(true);
    const photographerId = auth.currentUser.uid;
    const pricePerPhoto = event.pricePerPhoto;
    const mediaCollectionRef = collection(firestore, 'photographers', photographerId, 'events', eventId, 'media');

    Array.from(files).forEach(file => {
      const storageRef = ref(storage, `media/${photographerId}/${eventId}/${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on('state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(prev => ({ ...prev, [file.name]: progress }));
        },
        (error) => {
          console.error(`Upload failed for ${file.name}:`, error);
          toast({ variant: 'destructive', title: `Échec du téléversement de ${file.name}`, description: "Veuillez vérifier les règles CORS de votre bucket Storage."});
          setUploadProgress(prev => {
            const newState = { ...prev };
            delete newState[file.name];
            return newState;
          });
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          await addDocumentNonBlocking(mediaCollectionRef, {
            eventId: eventId,
            photographerId: photographerId,
            url: downloadURL,
            type: file.type.startsWith('video') ? 'video' : 'photo',
            uploadDate: serverTimestamp(),
            isPurchased: false,
            price: pricePerPhoto,
            name: file.name,
            description: '',
            imageHint: 'event photo'
          });

          setUploadProgress(prev => {
            const newState = { ...prev };
            delete newState[file.name];
            return newState;
          });

          toast({ title: 'Média téléversé !', description: `${file.name} a été ajouté à la galerie.` });
        }
      );
    });
  };

  useEffect(() => {
    const activeUploads = Object.keys(uploadProgress).length > 0;
    if (!activeUploads) {
      setIsUploading(false);
    }
  }, [uploadProgress]);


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
      if (e.key === 'ArrowRight') showNextImage();
      if (e.key === 'ArrowLeft') showPrevImage();
      if (e.key === 'Escape') setSelectedImageIndex(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImageIndex, showNextImage, showPrevImage]);

  const isLoading = isLoadingEvent || isLoadingMedia;

  if (isLoading && !mediaItems) {
    return <div className="flex h-full w-full items-center justify-center"><Loader className="h-8 w-8 animate-spin" /></div>;
  }
  
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Gestion de la galerie : {event?.name}</h1>
        <p className="text-muted-foreground">
          Gérez, téléchargez et prévisualisez les médias pour cet événement.
        </p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle className="font-headline">Télécharger de nouveaux médias</CardTitle>
            <CardDescription>Glissez-déposez des fichiers ici ou cliquez pour les sélectionner.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="flex items-center justify-center w-full">
            <label htmlFor="dropzone-file" className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-secondary ${isUploading ? '' : 'hover:bg-muted'}`}>
                <div className={`flex flex-col items-center justify-center pt-5 pb-6 ${isUploading ? 'opacity-50' : ''}`}>
                    <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                    <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Cliquez pour télécharger</span> ou glissez-déposez</p>
                    <p className="text-xs text-muted-foreground">Photos (JPG, PNG) et Vidéos (Bientôt disponible)</p>
                </div>
                <input id="dropzone-file" type="file" className="hidden" multiple disabled={isUploading} onChange={(e) => handleFileUpload(e.target.files)} accept="image/png, image/jpeg" />
            </label>
            </div>
            {Object.keys(uploadProgress).length > 0 && (
                <div className="mt-4 space-y-2">
                    <h3 className="font-semibold">Téléversements en cours...</h3>
                    {Object.entries(uploadProgress).map(([name, progress]) => (
                        <div key={name}>
                            <div className="flex justify-between text-sm">
                                <span className="truncate max-w-xs">{name}</span>
                                <span>{Math.round(progress)}%</span>
                            </div>
                            <Progress value={progress} className="h-2" />
                        </div>
                    ))}
                </div>
            )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle className="font-headline">Médias de l'événement</CardTitle>
            <CardDescription>{mediaItems?.length || 0} médias trouvés.</CardDescription>
        </CardHeader>
        <CardContent>
            {mediaItems && mediaItems.length > 0 ? (
                 <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                 {mediaItems.map((item, index) => (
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
      

      {selectedImageIndex !== null && mediaItems && mediaItems[selectedImageIndex] && (
        <Dialog open={selectedImageIndex !== null} onOpenChange={(isOpen) => !isOpen && setSelectedImageIndex(null)}>
          <DialogContent className="max-w-5xl h-full max-h-[95vh] p-0 bg-transparent border-none flex items-center justify-center">
            <Image
              src={mediaItems[selectedImageIndex].url}
              alt={mediaItems[selectedImageIndex].description || 'Media'}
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

    

    
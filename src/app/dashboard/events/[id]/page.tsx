'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Download, Link as LinkIcon, Loader, Images, ExternalLink, Camera } from "lucide-react";
import { useAuth, useDoc, useFirestore, useMemoFirebase, useCollection } from "@/firebase";
import { collection, doc, query } from "firebase/firestore";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

type Media = {
    id: string;
    url: string;
    description: string;
    imageHint: string;
}

function EventDetailsClientPage() {
  const params = useParams<{ id: string }>();
  const eventId = params.id;
  const { toast } = useToast();
  
  const auth = useAuth();
  const firestore = useFirestore();

  const [galleryUrl, setGalleryUrl] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setGalleryUrl(`${window.location.origin}/gallery/${eventId}`);
    }
  }, [eventId]);


  const eventRef = useMemoFirebase(() => {
    if (!auth.currentUser || !eventId) return null;
    return doc(firestore, 'photographers', auth.currentUser.uid, 'events', eventId);
  }, [firestore, auth.currentUser, eventId]);

  const { data: event, isLoading: isLoadingEvent } = useDoc<{ name: string }>(eventRef);

  const mediaQuery = useMemoFirebase(() => {
    if (!auth.currentUser || !eventId) return null;
    return query(collection(firestore, 'photographers', auth.currentUser.uid, 'events', eventId, 'media'));
  }, [firestore, auth.currentUser, eventId]);

  const { data: media, isLoading: isLoadingMedia } = useCollection<Media>(mediaQuery);


  const qrCodeUrl = galleryUrl ? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(galleryUrl)}` : '';

  const handleCopyLink = () => {
    if (!galleryUrl) return;
    navigator.clipboard.writeText(galleryUrl).then(() => {
        toast({
            title: 'Lien copié !',
            description: 'Le lien de la galerie a été copié dans votre presse-papiers.',
        });
    });
  };

  const isLoading = isLoadingEvent || isLoadingMedia;

  if (isLoading) {
    return <div className="flex justify-center items-center h-full w-full"><Loader className="h-8 w-8 animate-spin" /></div>;
  }

  if (!event) {
    return <div>Événement non trouvé.</div>;
  }

  return (
    <div className="flex flex-col gap-4 md:gap-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-headline">{event.name}</h1>
        <p className="text-muted-foreground text-sm md:text-base">
          ID de l'événement: {eventId}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-8">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Partager la galerie</CardTitle>
              <CardDescription>
                Vos clients peuvent scanner ce code ou utiliser le lien pour voir la galerie.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <div className="p-4 bg-white rounded-lg">
                {qrCodeUrl ? (
                  <Image
                    src={qrCodeUrl}
                    alt={`Code QR pour ${event.name}`}
                    width={250}
                    height={250}
                    className="rounded-md"
                  />
                ) : (
                  <div className="w-[250px] h-[250px] flex items-center justify-center bg-secondary rounded-md">
                    <Loader className="h-8 w-8 animate-spin" />
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2 w-full">
                 <Button variant="outline" className="w-full" asChild>
                    <a href={galleryUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Voir la galerie publique
                    </a>
                </Button>
                <div className="flex flex-col sm:flex-row gap-2 w-full">
                    <Button variant="secondary" className="w-full" onClick={handleCopyLink} disabled={!galleryUrl}>
                        <LinkIcon className="mr-2 h-4 w-4" />
                        Copier
                    </Button>
                    <Button className="w-full" asChild disabled={!qrCodeUrl}>
                        <a href={qrCodeUrl} download={`qr-code-${eventId}.png`}>
                        <Download className="mr-2 h-4 w-4" />
                        QR Code
                        </a>
                    </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                        <div>
                            <CardTitle className="font-headline">Galerie des médias</CardTitle>
                            <CardDescription>Un aperçu des médias téléchargés pour cet événement.</CardDescription>
                        </div>
                        <Button asChild>
                            <Link href={`/dashboard/events/${eventId}/gallery`}>
                                <Images className="mr-2 h-4 w-4" />
                                Gérer la galerie
                            </Link>
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    {media && media.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                            {media.slice(0, 8).map((image) => (
                                <div key={image.id} className="aspect-square relative">
                                    <Image
                                        src={image.url}
                                        alt={image.description || 'Media item'}
                                        fill
                                        className="rounded-md object-cover"
                                        data-ai-hint={image.imageHint || 'event photo'}
                                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                    />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-muted-foreground flex flex-col items-center justify-center">
                            <Camera className="h-10 w-10 mb-4" />
                            <p>Aucun média pour cet événement.</p>
                            <Button variant="link" asChild className="mt-2">
                                <Link href={`/dashboard/events/${eventId}/gallery`}>Téléchargez les premières photos</Link>
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}


export default function EventDetailsPage() {
    return <EventDetailsClientPage />;
}

'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Button } from "@/components/ui/button";
import { Download, Link as LinkIcon, Loader, Images } from "lucide-react";
import { useAuth, useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

function EventDetailsClientPage() {
  const params = useParams<{ id: string }>();
  const eventId = params.id;
  const { toast } = useToast();
  
  const auth = useAuth();
  const firestore = useFirestore();

  const [galleryUrl, setGalleryUrl] = useState('');

  useEffect(() => {
    // We need to construct the full URL on the client side
    // to ensure we have access to window.location.origin
    setGalleryUrl(`${window.location.origin}/gallery/${eventId}`);
  }, [eventId]);


  const eventRef = useMemoFirebase(() => {
    if (!auth.currentUser || !eventId) return null;
    return doc(firestore, 'photographers', auth.currentUser.uid, 'events', eventId);
  }, [firestore, auth.currentUser, eventId]);

  const { data: event, isLoading } = useDoc<{ name: string }>(eventRef);

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(galleryUrl)}`;

  const media = PlaceHolderImages.filter(p => p.id.startsWith("wedding-"));

  const handleCopyLink = () => {
    navigator.clipboard.writeText(galleryUrl).then(() => {
        toast({
            title: 'Lien copié !',
            description: 'Le lien de la galerie a été copié dans votre presse-papiers.',
        });
    });
  };

  if (isLoading) {
    return <div className="flex justify-center items-center"><Loader className="h-8 w-8 animate-spin" /></div>;
  }

  if (!event) {
    return <div>Événement non trouvé.</div>;
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">{event.name}</h1>
        <p className="text-muted-foreground">
          ID de l'événement: {eventId}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Partager la galerie</CardTitle>
              <CardDescription>
                Vos clients peuvent scanner ce code ou utiliser le lien pour voir la galerie.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <div className="p-4 bg-white rounded-lg">
                {galleryUrl && (
                  <Image
                    src={qrCodeUrl}
                    alt={`Code QR pour ${event.name}`}
                    width={250}
                    height={250}
                    className="rounded-md"
                  />
                )}
              </div>
              <div className="flex gap-2 w-full">
                <Button variant="outline" className="w-full" onClick={handleCopyLink} disabled={!galleryUrl}>
                    <LinkIcon className="mr-2 h-4 w-4" />
                    Copier le lien
                </Button>
                <Button className="w-full" asChild disabled={!galleryUrl}>
                    <a href={qrCodeUrl} download={`qr-code-${eventId}.png`}>
                      <Download className="mr-2 h-4 w-4" />
                      Télécharger le QR
                    </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-2">
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-start">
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
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {media.slice(0, 8).map((image, index) => (
                            <div key={index} className="aspect-square relative">
                                <Image
                                    src={image.imageUrl}
                                    alt={image.description}
                                    fill
                                    className="rounded-md object-cover"
                                    data-ai-hint={image.imageHint}
                                />
                            </div>
                        ))}
                    </div>
                     <div className="text-center py-8 text-muted-foreground">
                        <p>Le téléchargement de médias n'est pas encore implémenté.</p>
                    </div>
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

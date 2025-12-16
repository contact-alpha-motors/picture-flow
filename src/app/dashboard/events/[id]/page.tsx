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
import { Download, Link as LinkIcon } from "lucide-react";

export default function EventDetailsPage({ params }: { params: { id: string } }) {
  const eventName = "Mariage Johnson & Lee";
  const galleryUrl = `https://flashframe.app/gallery/${params.id}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(galleryUrl)}`;

  const media = PlaceHolderImages.filter(p => p.id.startsWith("wedding-"));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">{eventName}</h1>
        <p className="text-muted-foreground">
          ID de l'événement: {params.id}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">Partager cet événement</CardTitle>
              <CardDescription>
                Les clients peuvent scanner ce code QR pour voir la galerie.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <div className="p-4 bg-white rounded-lg">
                <Image
                  src={qrCodeUrl}
                  alt={`Code QR pour ${eventName}`}
                  width={250}
                  height={250}
                  className="rounded-md"
                />
              </div>
              <div className="flex gap-2 w-full">
                <Button variant="outline" className="w-full">
                    <LinkIcon className="mr-2 h-4 w-4" />
                    Copier le lien
                </Button>
                <Button className="w-full">
                    <Download className="mr-2 h-4 w-4" />
                    Télécharger le QR
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="md:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Galerie des médias</CardTitle>
                    <CardDescription>Un aperçu des médias téléchargés pour cet événement.</CardDescription>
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
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}

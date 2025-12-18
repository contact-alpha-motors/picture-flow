
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { fr } from 'date-fns/locale';
import { CalendarIcon, Ban } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useAuth, useFirestore } from "@/firebase";
import { collection, doc, setDoc, writeBatch } from "firebase/firestore";
import { useState } from "react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { v4 as uuidv4 } from "uuid";


const formSchema = z.object({
  eventName: z.string().min(2, {
    message: "Le nom de l'événement doit comporter au moins 2 caractères.",
  }),
  description: z.string().optional(),
  eventDate: z.date({
    required_error: "Une date d'événement est requise.",
  }),
  pricePerPhoto: z.coerce.number().min(0, "Le prix doit être un nombre positif."),
});

export default function NewEventPage() {
  const router = useRouter();
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      eventName: "",
      description: "",
      pricePerPhoto: 3000,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!auth.currentUser || !firestore) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Vous devez être connecté pour créer un événement.",
      });
      return;
    }
    setIsSubmitting(true);

    try {
      const eventsRef = collection(firestore, 'events');
      const newEventRef = doc(eventsRef);
      const eventId = newEventRef.id;

      const newEventData = {
        id: eventId,
        name: values.eventName,
        description: values.description || "",
        eventDate: values.eventDate,
        pricePerPhoto: values.pricePerPhoto,
        photographerId: auth.currentUser.uid,
        status: 'Brouillon'
      };

      // Start a batch write
      const batch = writeBatch(firestore);

      // 1. Set the event document
      batch.set(newEventRef, newEventData);

      // 2. Add placeholder media to the subcollection
      const mediaRef = collection(firestore, 'events', eventId, 'media');
      const placeholderMedia = PlaceHolderImages.filter(p => p.id.startsWith('wedding-'));

      placeholderMedia.forEach(p_image => {
        const mediaId = uuidv4();
        const mediaDocRef = doc(mediaRef, mediaId);
        const newMediaData = {
            id: mediaId,
            eventId: eventId,
            url: p_image.imageUrl,
            description: p_image.description,
            imageHint: p_image.imageHint,
            type: 'photo',
            uploadDate: new Date(),
            isPurchased: false,
            price: values.pricePerPhoto
        };
        batch.set(mediaDocRef, newMediaData);
      });
      
      // Commit the batch
      await batch.commit();

      toast({
        title: "Événement créé !",
        description: "Votre événement a été créé avec une galerie de photos de démonstration.",
      });
      router.push(`/dashboard/events/${eventId}`);
    } catch (error) {
      console.error("Error creating event: ", error);
      toast({
        variant: "destructive",
        title: "Oh non! Quelque chose s'est mal passé.",
        description: "Impossible de créer l'événement. Veuillez réessayer.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleUploadClick = () => {
    toast({
        variant: "default",
        title: "Étape suivante",
        description: "Des images de démonstration seront ajoutées automatiquement. Vous pourrez téléverser vos propres médias après la création."
    });
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Créer un nouvel événement</h1>
        <p className="text-muted-foreground">
          Remplissez les détails ci-dessous. Une galerie avec des images de démonstration sera créée.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Détails de l'événement</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="eventName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nom de l'événement</FormLabel>
                        <FormControl>
                          <Input placeholder="ex: Mariage Johnson & Lee" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Une brève description de l'événement..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="eventDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Date de l'événement</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-[240px] pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP", { locale: fr })
                                ) : (
                                  <span>Choisissez une date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) =>
                                date < new Date("1900-01-01")
                              }
                              initialFocus
                              locale={fr}
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Télécharger des médias</CardTitle>
                  <CardDescription>Vous pourrez ajouter vos propres médias après avoir créé l'événement.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div 
                    onClick={handleUploadClick}
                    className="flex items-center justify-center w-full"
                  >
                    <div className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-not-allowed bg-secondary/50">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                            <Ban className="w-8 h-8 mb-4 text-muted-foreground" />
                            <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Téléversement désactivé</span></p>
                            <p className="text-xs text-muted-foreground">Créez d'abord l'événement.</p>
                        </div>
                    </div>
                  </div> 
                </CardContent>
              </Card>

            </div>

            <div className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle className="font-headline">Tarification</CardTitle>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="pricePerPhoto"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Prix par photo</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground font-sans">FCFA</span>
                            <Input type="number" placeholder="3000" className="pl-12" {...field} />
                          </div>
                        </FormControl>
                        <FormDescription>
                          Définissez un prix pour les téléchargements de photos individuelles.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </div>
          </div>
          
          <Button type="submit" size="lg" disabled={isSubmitting}>
            {isSubmitting ? "Création en cours..." : "Créer l'événement"}
          </Button>
        </form>
      </Form>
    </div>
  );
}

    
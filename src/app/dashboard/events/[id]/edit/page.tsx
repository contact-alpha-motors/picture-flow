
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
import { CalendarIcon, Loader } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useRouter, useParams } from "next/navigation";
import { useAuth, useDoc, useFirestore, useMemoFirebase } from "@/firebase";
import { doc, updateDoc, setDoc } from "firebase/firestore";
import { useState, useEffect } from "react";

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

type EventData = {
    id: string;
    name: string;
    description?: string;
    eventDate: { toDate: () => Date };
    pricePerPhoto: number;
}

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const eventId = params.id;
  const { toast } = useToast();
  const auth = useAuth();
  const firestore = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const eventRef = useMemoFirebase(() => {
    if (!auth.currentUser || !eventId) return null;
    return doc(firestore, 'photographers', auth.currentUser.uid, 'events', eventId);
  }, [firestore, auth.currentUser, eventId]);

  const { data: event, isLoading: isLoadingEvent } = useDoc<EventData>(eventRef);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      eventName: '',
      description: '',
      pricePerPhoto: 0,
    }
  });

  useEffect(() => {
    if (event) {
      form.reset({
        eventName: event.name,
        description: event.description || '',
        eventDate: event.eventDate.toDate(),
        pricePerPhoto: event.pricePerPhoto,
      });
    }
  }, [event, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!auth.currentUser || !firestore || !eventId) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Données manquantes pour mettre à jour l'événement.",
      });
      return;
    }
    setIsSubmitting(true);

    try {
      const photographerId = auth.currentUser.uid;
      const photographerEventRef = doc(firestore, 'photographers', photographerId, 'events', eventId);
      const publicEventRef = doc(firestore, 'events', eventId);

      const updatedData = {
        name: values.eventName,
        description: values.description || '',
        eventDate: values.eventDate,
        pricePerPhoto: values.pricePerPhoto,
      };

      // Update photographer's private event doc
      await updateDoc(photographerEventRef, updatedData);
      
      // Update or create public lookup doc. Use setDoc with merge to be safe.
      await setDoc(publicEventRef, {
        id: eventId,
        name: values.eventName,
        eventDate: values.eventDate,
        pricePerPhoto: values.pricePerPhoto,
        photographerId: photographerId
      }, { merge: true });

      toast({
        title: "Événement mis à jour !",
        description: "Les modifications ont été enregistrées avec succès.",
      });
      router.push(`/dashboard/events/${eventId}`);
    } catch (error) {
      console.error("Error updating event: ", error);
      toast({
        variant: "destructive",
        title: "Oh non! Quelque chose s'est mal passé.",
        description: "Impossible de mettre à jour l'événement. Veuillez réessayer.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoadingEvent) {
      return (
          <div className="flex h-full w-full items-center justify-center">
              <Loader className="h-8 w-8 animate-spin" />
          </div>
      )
  }

  if (!event) {
      return <div>Événement non trouvé.</div>
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Modifier l'événement</h1>
        <p className="text-muted-foreground">
          Mettez à jour les détails de votre événement.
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
            {isSubmitting ? "Mise à jour..." : "Enregistrer les modifications"}
          </Button>
        </form>
      </Form>
    </div>
  );
}

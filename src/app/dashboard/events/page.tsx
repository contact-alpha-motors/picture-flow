
'use client';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { PlusCircle, MoreHorizontal, Loader, CheckCircle, Archive, FileText, Pencil } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
    DropdownMenuSeparator
  } from "@/components/ui/dropdown-menu"
import { useAuth, useFirestore } from "@/firebase";
import { collection, query, doc, updateDoc, getDocs } from "firebase/firestore";
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";

type EventStatus = 'Brouillon' | 'Publié' | 'Archivé';

type Event = {
    id: string;
    name: string;
    eventDate: { toDate: () => Date };
    status?: EventStatus;
}

export default function EventsPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchEvents() {
      if (!auth.currentUser || !firestore) {
        // Wait until auth and firestore are initialized
        return;
      }

      setIsLoading(true);
      try {
        const eventsQuery = query(
          collection(firestore, 'photographers', auth.currentUser.uid, 'events')
        );
        
        const querySnapshot = await getDocs(eventsQuery);
        const eventsData: Event[] = [];
        querySnapshot.forEach((doc) => {
            eventsData.push({ id: doc.id, ...doc.data() } as Event);
        });

        console.log('[EventsPage] Barebone fetch result:', eventsData);
        setEvents(eventsData);

      } catch (error) {
        console.error("Error fetching events directly:", error);
        toast({
          variant: "destructive",
          title: "Erreur de chargement",
          description: "Impossible de récupérer les événements.",
        });
      } finally {
        setIsLoading(false);
      }
    }

    fetchEvents();
  }, [auth.currentUser, firestore, toast]);


  const handleChangeStatus = async (eventId: string, newStatus: EventStatus) => {
    if (!auth.currentUser) return;
    const eventRef = doc(firestore, 'photographers', auth.currentUser.uid, 'events', eventId);
    try {
      await updateDoc(eventRef, { status: newStatus });
      toast({
        title: "Statut mis à jour",
        description: `L'événement est maintenant "${newStatus}".`,
      });
      // Manually update the state to reflect the change immediately
      setEvents(prevEvents => prevEvents.map(e => e.id === eventId ? { ...e, status: newStatus } : e));
    } catch (error) {
      console.error("Error updating status: ", error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de mettre à jour le statut.",
      });
    }
  };

  const getStatusVariant = (status: EventStatus | undefined) => {
    switch (status) {
      case 'Publié':
        return 'default';
      case 'Archivé':
        return 'destructive';
      case 'Brouillon':
      default:
        return 'secondary';
    }
  };

  return (
    <div className="flex flex-col gap-4 md:gap-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold font-headline">Événements</h1>
          <p className="text-muted-foreground">
            Gérez vos événements de photographie.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/events/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Créer un Nouvel Événement
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Vos Événements</CardTitle>
          <CardDescription>La liste de tous vos événements.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="flex justify-center items-center py-8">
              <Loader className="h-8 w-8 animate-spin" />
            </div>
          )}
          {!isLoading && events.length > 0 && (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Événement</TableHead>
                    <TableHead>ID (Debug)</TableHead>
                    <TableHead className="hidden sm:table-cell">Statut</TableHead>
                    <TableHead className="hidden md:table-cell">Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {events.map((event) => (
                    <TableRow key={event.id}>
                      <TableCell className="font-medium">{event.name}</TableCell>
                      <TableCell>
                        <code className="text-xs text-muted-foreground">{event.id}</code>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge variant={getStatusVariant(event.status)}>
                          {event.status || 'Brouillon'}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{format(event.eventDate.toDate(), 'P', { locale: fr })}</TableCell>
                      <TableCell className="text-right">
                      <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Ouvrir le menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem asChild><Link href={`/dashboard/events/${event.id}`}>Voir les détails</Link></DropdownMenuItem>
                            <DropdownMenuItem asChild>
                                <Link href={`/dashboard/events/${event.id}/edit`}>
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Modifier
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuSub>
                              <DropdownMenuSubTrigger>Changer le statut</DropdownMenuSubTrigger>
                              <DropdownMenuSubContent>
                                <DropdownMenuItem onClick={() => handleChangeStatus(event.id, 'Brouillon')}>
                                  <FileText className="mr-2 h-4 w-4" />
                                  Brouillon
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleChangeStatus(event.id, 'Publié')}>
                                  <CheckCircle className="mr-2 h-4 w-4" />
                                  Publié
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleChangeStatus(event.id, 'Archivé')}>
                                  <Archive className="mr-2 h-4 w-4" />
                                  Archivé
                                </DropdownMenuItem>
                              </DropdownMenuSubContent>
                            </DropdownMenuSub>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" disabled>Supprimer</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
           {!isLoading && events?.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <p>Vous n'avez pas encore d'événements.</p>
                <Button variant="link" asChild className="mt-2">
                  <Link href="/dashboard/events/new">Créez-en un maintenant</Link>
                </Button>
              </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}

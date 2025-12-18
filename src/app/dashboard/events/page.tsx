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
import { PlusCircle, MoreHorizontal, Loader } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import { useAuth, useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function EventsPage() {
  const auth = useAuth();
  const firestore = useFirestore();

  const eventsQuery = useMemoFirebase(() => {
    if (!auth.currentUser) return null;
    return query(
      collection(firestore, 'photographers', auth.currentUser.uid, 'events')
    );
  }, [firestore, auth.currentUser]);

  const { data: events, isLoading } = useCollection<{
    name: string;
    eventDate: { toDate: () => Date };
    status?: string; // Status might not exist on all documents
  }>(eventsQuery);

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
          {!isLoading && events && (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Événement</TableHead>
                    <TableHead className="hidden sm:table-cell">Statut</TableHead>
                    <TableHead className="hidden md:table-cell">Date</TableHead>
                    <TableHead className="hidden lg:table-cell">Vues</TableHead>
                    <TableHead className="text-right">Ventes</TableHead>
                    <TableHead>
                      <span className="sr-only">Actions</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {events.map((event) => (
                    <TableRow key={event.id}>
                      <TableCell className="font-medium">{event.name}</TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge variant={event.status === 'Publié' ? 'default' : event.status === 'Brouillon' ? 'secondary' : 'outline'}>
                          {event.status || 'Brouillon'}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">{format(event.eventDate.toDate(), 'P', { locale: fr })}</TableCell>
                      <TableCell className="hidden lg:table-cell">0</TableCell>
                      <TableCell className="text-right">0 FCFA</TableCell>
                      <TableCell>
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
                            <DropdownMenuItem>Modifier</DropdownMenuItem>
                            <DropdownMenuItem>Supprimer</DropdownMenuItem>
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

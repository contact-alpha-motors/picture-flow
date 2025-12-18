'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DollarSign, Eye, ShoppingCart, Users, Loader, Calendar as CalendarIcon, ExternalLink } from "lucide-react";
import { SalesChart, ViewsChart } from "@/components/analytics-charts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Image from "next/image";
import { useAuth, useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import Link from "next/link";
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from "@/components/ui/button";


type Event = {
    id: string;
    name: string;
    eventDate: { toDate: () => Date };
    status?: 'Brouillon' | 'Publié' | 'Archivé';
}

type Media = {
    id: string;
    name: string;
    url: string;
    sales: number;
}

export default function DashboardPage() {
    const auth = useAuth();
    const firestore = useFirestore();

    const eventsQuery = useMemoFirebase(() => {
        if (!auth.currentUser) return null;
        return query(
          collection(firestore, 'photographers', auth.currentUser.uid, 'events'),
          orderBy('eventDate', 'desc')
        );
    }, [firestore, auth.currentUser]);

    const recentEventsQuery = useMemoFirebase(() => {
        if (!auth.currentUser) return null;
        return query(
          collection(firestore, 'photographers', auth.currentUser.uid, 'events'),
          orderBy('eventDate', 'desc'),
          limit(5)
        );
    }, [firestore, auth.currentUser]);


    const { data: events, isLoading: isLoadingEvents } = useCollection<Event>(eventsQuery);
    const { data: recentEvents, isLoading: isLoadingRecentEvents } = useCollection<Event>(recentEventsQuery);


    // This is a placeholder for a more complex aggregation
    const topMedia: Media[] = []; // Placeholder, would be derived from sales data.


    if (isLoadingEvents || isLoadingRecentEvents) {
        return <div className="flex h-full w-full items-center justify-center"><Loader className="h-8 w-8 animate-spin" /></div>;
    }


  return (
    <div className="flex flex-col gap-4 md:gap-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-headline">Tableau de bord</h1>
        <p className="text-muted-foreground">
          Content de vous revoir ! Voici un résumé de votre activité.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenu Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0 FCFA</div>
            <p className="text-xs text-muted-foreground">
              Données de ventes bientôt disponibles
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ventes Totales</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
               Données de ventes bientôt disponibles
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Événements</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              Nombre total d'événements créés
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nouveaux Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
              Données clients bientôt disponibles
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-8">
          <Card>
              <CardHeader>
                  <CardTitle className="font-headline">Événements Récents</CardTitle>
                  <CardDescription>Vos 5 derniers événements créés.</CardDescription>
              </CardHeader>
              <CardContent>
                  {recentEvents && recentEvents.length > 0 ? (
                      <div className="space-y-4">
                          {recentEvents.map(event => (
                              <div key={event.id} className="flex items-center">
                                  <CalendarIcon className="h-5 w-5 text-muted-foreground" />
                                  <div className="ml-4 flex-1">
                                      <p className="text-sm font-medium leading-none">{event.name}</p>
                                      <p className="text-sm text-muted-foreground">{format(event.eventDate.toDate(), 'P', { locale: fr })}</p>
                                  </div>
                                  <Button variant="outline" size="sm" asChild>
                                      <Link href={`/dashboard/events/${event.id}`}>
                                          Détails
                                          <ExternalLink className="h-3 w-3 ml-2" />
                                      </Link>
                                  </Button>
                              </div>
                          ))}
                      </div>
                  ) : (
                      <div className="text-center text-sm text-muted-foreground py-8">
                          Aucun événement récent.
                      </div>
                  )}
              </CardContent>
          </Card>
          <Card>
              <CardHeader>
                  <CardTitle className="font-headline">Médias les Plus Populaires</CardTitle>
                  <CardDescription>
                      Vos photos et vidéos les plus achetées.
                  </CardDescription>
              </CardHeader>
              <CardContent>
                  {topMedia.length > 0 ? (
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead>Média</TableHead>
                                  <TableHead className="text-right">Ventes</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                              {topMedia.map(item => (
                                  <TableRow key={item.id}>
                                      <TableCell>
                                          <div className="flex items-center gap-3">
                                              <Image src={item.url} width={40} height={40} alt={item.name} className="rounded-md" />
                                              <span className="font-medium">{item.name}</span>
                                          </div>
                                      </TableCell>
                                      <TableCell className="text-right">{item.sales}</TableCell>
                                  </TableRow>
                              ))}
                          </TableBody>
                      </Table>
                  ) : (
                      <div className="text-center text-sm text-muted-foreground py-8">
                          Aucune vente pour le moment.
                      </div>
                  )}
              </CardContent>
          </Card>
      </div>
    </div>
  );
}

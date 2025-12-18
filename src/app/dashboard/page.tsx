'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DollarSign, Eye, ShoppingCart, Users, Loader } from "lucide-react";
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
import { collection, query, where } from "firebase/firestore";
import Link from "next/link";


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
        return query(collection(firestore, 'photographers', auth.currentUser.uid, 'events'));
    }, [firestore, auth.currentUser]);

    const { data: events, isLoading: isLoadingEvents } = useCollection(eventsQuery);

    const mediaQuery = useMemoFirebase(() => {
        if (!auth.currentUser) return null;
        // This query would be more complex in a real app, maybe querying a separate 'sales' collection
        // For now, let's pretend we have a 'sales' field on media
        return query(
            collection(firestore, 'photographers', auth.currentUser.uid, 'events'),
            // In a real app we would query media subcollections, but for simplicity we keep it flat for now
        );
    }, [firestore, auth.currentUser]);

    // This is a placeholder for a more complex aggregation
    const { data: allEventDocs, isLoading: isLoadingMedia } = useCollection(mediaQuery);

    const topMedia: Media[] = []; // Placeholder, would be derived from sales data.


    if (isLoadingEvents) {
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

      <div className="grid gap-4 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="font-headline">Aperçu des Ventes</CardTitle>
             <CardDescription>Données de ventes bientôt disponibles.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <SalesChart />
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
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

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Vues par Événement</CardTitle>
          <CardDescription>
            Une répartition des vues de médias sur vos événements récents. (Données statiques)
          </CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
          <ViewsChart />
        </CardContent>
      </Card>
    </div>
  );
}

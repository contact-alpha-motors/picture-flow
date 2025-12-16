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
import { PlusCircle, MoreHorizontal } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"

const events = [
  {
    id: "evt_1",
    name: "Mariage Johnson & Lee",
    date: "2024-06-15",
    status: "Publié",
    views: "12,403",
    sales: "3,258,000 FCFA",
  },
  {
    id: "evt_2",
    name: "Conférence InnovateTech 2024",
    date: "2024-05-20",
    status: "Publié",
    views: "8,921",
    sales: "1,926,300 FCFA",
  },
  {
    id: "evt_3",
    name: "Festival de Musique d'Été",
    date: "2024-07-04",
    status: "Brouillon",
    views: "0",
    sales: "0 FCFA",
  },
  {
    id: "evt_4",
    name: "30e Anniversaire d'Emily",
    date: "2024-06-22",
    status: "Publié",
    views: "2,105",
    sales: "510,000 FCFA",
  },
  {
    id: "evt_5",
    name: "Gala de Charité 2024",
    date: "2024-04-12",
    status: "Archivé",
    views: "25,842",
    sales: "7,734,000 FCFA",
  },
];

export default function EventsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Événements</h1>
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Événement</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Vues</TableHead>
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
                  <TableCell>
                    <Badge variant={event.status === 'Publié' ? 'default' : event.status === 'Brouillon' ? 'secondary' : 'outline'}>
                      {event.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{event.date}</TableCell>
                  <TableCell>{event.views}</TableCell>
                  <TableCell className="text-right">{event.sales}</TableCell>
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
                        <DropdownMenuItem asChild><Link href="/dashboard/events/sample-event">Voir les détails</Link></DropdownMenuItem>
                        <DropdownMenuItem>Modifier</DropdownMenuItem>
                        <DropdownMenuItem>Supprimer</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

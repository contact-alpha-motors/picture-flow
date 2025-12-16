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
    name: "Johnson & Lee Wedding",
    date: "2024-06-15",
    status: "Published",
    views: "12,403",
    sales: "$5,430.00",
  },
  {
    id: "evt_2",
    name: "InnovateTech Conference 2024",
    date: "2024-05-20",
    status: "Published",
    views: "8,921",
    sales: "$3,210.50",
  },
  {
    id: "evt_3",
    name: "Summer Music Fest",
    date: "2024-07-04",
    status: "Draft",
    views: "0",
    sales: "$0.00",
  },
  {
    id: "evt_4",
    name: "Emily's 30th Birthday",
    date: "2024-06-22",
    status: "Published",
    views: "2,105",
    sales: "$850.00",
  },
  {
    id: "evt_5",
    name: "Charity Gala 2024",
    date: "2024-04-12",
    status: "Archived",
    views: "25,842",
    sales: "$12,890.00",
  },
];

export default function EventsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Events</h1>
          <p className="text-muted-foreground">
            Manage your photography events.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/events/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Create New Event
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Events</CardTitle>
          <CardDescription>A list of all your events.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Views</TableHead>
                <TableHead className="text-right">Sales</TableHead>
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
                    <Badge variant={event.status === 'Published' ? 'default' : event.status === 'Draft' ? 'secondary' : 'outline'}>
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
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem asChild><Link href="/dashboard/events/sample-event">View Details</Link></DropdownMenuItem>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuItem>Delete</DropdownMenuItem>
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

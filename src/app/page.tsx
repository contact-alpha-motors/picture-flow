import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Camera, Users } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero');

  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-16 flex items-center bg-background/95 backdrop-blur-sm sticky top-0 z-50">
        <Link href="#" className="flex items-center justify-center" prefetch={false}>
          <Camera className="h-6 w-6 text-primary" />
          <span className="sr-only">FOLD Production</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Button asChild>
            <Link href="/dashboard">Connexion</Link>
          </Button>
        </nav>
      </header>
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 xl:gap-24">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl xl:text-6xl/none font-headline">
                    Gestion des Médias pour FOLD Production
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Un outil interne pour gérer facilement les médias pendant les événements. Téléchargez des médias, générez un code QR pour une galerie et laissez les clients voir et sélectionner des images.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/dashboard">
                      Aller au tableau de bord
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="secondary" size="lg">
                    <Link href="/gallery/sample-event">
                      Voir la galerie d'exemple
                    </Link>
                  </Button>
                </div>
              </div>
              {heroImage && (
                 <div className="relative aspect-video w-full">
                    <Image
                        src={heroImage.imageUrl}
                        alt={heroImage.description}
                        fill
                        className="mx-auto overflow-hidden rounded-xl object-cover"
                        data-ai-hint={heroImage.imageHint}
                        sizes="(max-width: 1024px) 100vw, 600px"
                    />
                 </div>
              )}
            </div>
          </div>
        </section>
        <section className="w-full py-12 md:py-24 lg:py-32 bg-secondary">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Fonctionnalités Clés</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Comment ça marche</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Une expérience transparente pour les photographes et les clients.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:max-w-none mt-12">
              <div className="grid gap-1 text-center">
                <h3 className="text-lg font-bold font-headline">Pour les Photographes</h3>
                <p className="text-sm text-muted-foreground">
                  Téléchargez les photos de vos événements, fixez vos prix et obtenez un code QR unique à partager avec les participants.
                </p>
              </div>
              <div className="grid gap-1 text-center">
                <h3 className="text-lg font-bold font-headline">Pour les Clients</h3>
                <p className="text-sm text-muted-foreground">
                  Scannez le code QR lors de l'événement pour accéder instantanément à la galerie. Parcourez, sélectionnez et achetez vos photos préférées.
                </p>
              </div>
              <div className="grid gap-1 text-center">
                <h3 className="text-lg font-bold font-headline">Téléchargements Instantanés</h3>
                <p className="text-sm text-muted-foreground">
                  Une fois achetées, téléchargez immédiatement les photos en haute résolution et sans filigrane sur n'importe quel appareil.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 FOLD Production. Tous droits réservés.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Conditions d'utilisation
          </Link>
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Confidentialité
          </Link>
        </nav>
      </footer>
    </div>
  );
}

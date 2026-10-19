import { FreeShippingProgress } from '@/features/cart';
import { VoucherCard } from '@/features/vouchers';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Sheet,
  SheetContent,
  SheetTrigger,
  Skeleton,
  useToast,
} from '@/shared/ui';
import { Demo, Section } from './Section';

export function FeedbackSection() {
  const toast = useToast();

  return (
    <Section id="feedback" title="Overlays, feedback, commerce">
      <Demo label="Dialog · Sheet · Toast">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost">Ouvrir un dialogue</Button>
          </DialogTrigger>
          <DialogContent
            title="Un petit cadeau de bienvenue"
            description="−15 % sur votre première commande."
          >
            <DialogClose asChild>
              <Button>Recevoir mon code</Button>
            </DialogClose>
          </DialogContent>
        </Dialog>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost">Ouvrir le panier</Button>
          </SheetTrigger>
          <SheetContent
            title="Votre panier"
            footer={<Button className="w-full">Passer commande</Button>}
          >
            <FreeShippingProgress subtotal={68} threshold={80} />
          </SheetContent>
        </Sheet>
        <Button
          variant="ghost"
          onClick={() => {
            toast('Body croisé en coton bio est dans votre panier');
          }}
        >
          Afficher un toast
        </Button>
      </Demo>

      <Demo
        label="FreeShippingProgress · CHF 12 left, reached"
        className="grid gap-3 sm:grid-cols-2"
      >
        <FreeShippingProgress subtotal={68} threshold={80} />
        <FreeShippingProgress subtotal={92.4} threshold={80} />
      </Demo>

      <Demo
        label="VoucherCard · CHF 200 used on a CHF 50 order, used up, expired"
        className="grid gap-4 md:grid-cols-3"
      >
        <VoucherCard
          code="BABY-7KQ2-M9XD"
          balance={150}
          initialAmount={200}
          status="Active"
          expiresAt="2027-10-16T21:59:59Z"
        />
        <VoucherCard
          code="BIENVENUE-3HT8"
          balance={0}
          initialAmount={50}
          status="Depleted"
          expiresAt={null}
        />
        <VoucherCard
          code="NAISSANCE-P4L1"
          balance={30}
          initialAmount={30}
          status="Expired"
          expiresAt="2026-03-31T21:59:59Z"
        />
      </Demo>

      <Demo
        label="Skeleton · product card while loading"
        className="grid w-full grid-cols-2 gap-3 md:grid-cols-4"
      >
        {[0, 1].map((key) => (
          <div key={key} className="flex flex-col gap-3">
            <Skeleton className="aspect-[1/1.04]" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-6 w-4/5" />
          </div>
        ))}
      </Demo>
    </Section>
  );
}

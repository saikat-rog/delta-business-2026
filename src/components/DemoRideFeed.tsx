import { useEffect, useState } from 'react';

const rides = [
  { route: 'Sector 17 → Industrial Area', seconds: 12 },
  { route: 'Mohali → Zirakpur', seconds: 16 },
  { route: 'Panchkula → Manimajra', seconds: 9 },
  { route: 'Kharar → Sector 43', seconds: 14 },
];

type DemoOrder = (typeof rides)[number] & { id: number; expiresAt: number; fare: number };

export function DemoRideFeed({ unlocked, onRecharge }: { unlocked: boolean; onRecharge: () => void }) {
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [now, setNow] = useState(0);
  const [trying, setTrying] = useState<number | null>(null);

  useEffect(() => {
    let id = 0;
    const nextBurstSize = () => 3 + Math.floor(Math.random() * 2);
    let burstRemaining = nextBurstSize();
    let arrivalTimer: number;
    function arrive() {
      const time = Date.now();
      const sample = rides[Math.floor(Math.random() * rides.length)];
      const fare = 100 + Math.floor(Math.random() * 501);
      const order = { ...sample, id: id++, expiresAt: time + sample.seconds * 1000, fare };
      setOrders((current) => [order, ...current]);
      setNow(time);
      burstRemaining--;
      const pause = burstRemaining === 0;
      if (pause) burstRemaining = nextBurstSize();
      arrivalTimer = window.setTimeout(arrive, pause ? 2000 + Math.random() * 1000 : 350 + Math.random() * 275);
    }
    arrivalTimer = window.setTimeout(arrive, 0);
    const clock = window.setInterval(() => {
      const time = Date.now();
      setNow(time);
      setOrders((current) => current.filter((order) => time < order.expiresAt + 2500));
    }, 100);
    return () => {
      window.clearTimeout(arrivalTimer);
      window.clearInterval(clock);
    };
  }, []);

  return (
    <section aria-labelledby="demo-rides-title" className="mt-5">
      <div className="relative min-h-[230px]">
        <div inert={!unlocked} className={unlocked ? '' : 'pointer-events-none select-none blur-[3.5px]'}>
          {orders.map((order) => {
            const ride = { ...order, remaining: Math.ceil((order.expiresAt - now) / 1000) };
            return (
            <div key={ride.id} className={`demo-order ${now >= ride.expiresAt + 1900 ? 'demo-order-exiting' : ''}`}>
            <div className="min-h-0 overflow-hidden pb-3">
            <article key={ride.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-4">
              <div>
                <h3 className="font-bold">{ride.route}</h3>
                <p className="text-neutral-600">{ride.remaining > 0 ? `Expires in ${ride.remaining}s` : 'Auto-declined'}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-[1.7rem] font-bold ${unlocked ? '' : 'blur-[6px]'}`}>₹{ride.fare}</span>
                <button type="button" disabled={!unlocked || ride.remaining <= 0 || trying !== null}
                  onClick={() => setTrying(ride.id)} className="rounded-lg bg-[#0445DA] px-4 py-2 font-semibold text-white disabled:opacity-50">
                  Accept
                </button>
              </div>
            </article>
            </div>
            </div>
          ); })}
        </div>
        {!unlocked && (
          <div className="pointer-events-none fixed inset-0 grid place-items-center">
            <div className="pointer-events-auto w-full max-w-[400px] px-5 text-center">
              <p className="mb-5 text-[2.4rem] font-bold leading-tight text-neutral-950 sm:text-[3rem]">Recharge your wallet to accept rides.</p>
              <button type="button" onClick={onRecharge} className="min-h-14 w-full max-w-[300px] rounded-xl bg-[#0445DA] px-6 py-4 text-[1.8rem] font-bold text-white hover:bg-[#0336aa]">Recharge Wallet</button>
            </div>
          </div>
        )}
      </div>
      {unlocked && trying !== null && (
        <div className="sticky bottom-0 mt-4 flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <p role="status" className="flex items-center gap-2 font-semibold text-[#0445DA]">
            <span aria-hidden="true" className="size-4 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />
            Preview: Trying to accept…
          </p>
          <button type="button" onClick={() => setTrying(null)} className="font-semibold text-[#0445DA] underline">Cancel</button>
        </div>
      )}
    </section>
  );
}

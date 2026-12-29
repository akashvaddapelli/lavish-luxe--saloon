'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { Star } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';
import FadeUp from '../ui/FadeUp';

const featuredStylistDisplay: Record<string, { name: string; avatarUrl: string; teamOrder: number }> = {
  'sty-2': { name: 'Arjun Mehta', avatarUrl: '/images/stylists/arjun-mehta.png', teamOrder: 1 },
  'sty-1': { name: 'Priya Sharma', avatarUrl: '/images/stylists/priya-sharma.png', teamOrder: 2 },
  'sty-4': { name: 'Rahul Verma', avatarUrl: '/images/stylists/rahul-verma.png', teamOrder: 3 },
  'sty-3': { name: 'Sunitha Rao', avatarUrl: '/images/stylists/sunita-rao.png', teamOrder: 4 },
};

function StylistAvatar({ name, avatarUrl }: { name?: string; avatarUrl?: string | null }) {
  const [imageFailed, setImageFailed] = useState(false);

  if (avatarUrl && !imageFailed) {
    return (
      <div className="relative w-full h-full">
        <Image
          src={avatarUrl}
          alt={name ?? 'Stylist'}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
          onError={() => setImageFailed(true)}
        />
      </div>
    );
  }

  return (
    <span className="font-headline text-[48px]" style={{ color: 'var(--clay)', fontWeight: 500 }}>
      {name?.charAt(0)}
    </span>
  );
}

export default function TeamSection() {
  const { data: stylists } = useQuery({
    queryKey: ['stylists-home'],
    queryFn: () => fetch('/api/stylists').then(r => r.json()),
    staleTime: 5 * 60 * 1000,
  });

  const teamStylists = (stylists ?? [])
    .map((stylist: any) => {
      const display = featuredStylistDisplay[stylist.id];
      return display ? { ...stylist, ...display } : stylist;
    })
    .filter((stylist: any) => stylist.teamOrder)
    .sort((a: any, b: any) => a.teamOrder - b.teamOrder)
    .slice(0, 4);

  return (
    <section className="py-20 md:py-28 px-6 md:px-20">
      <SectionHeading label="Our Experts" title="Meet the Team" subtitle="Skilled professionals dedicated to making you look and feel extraordinary." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-[1200px] mx-auto">
        {teamStylists.map((stylist: any, i: number) => (
          <FadeUp key={stylist.id} delay={i * 0.06}>
            <div className="glass-card overflow-hidden transition-all duration-300 hover:-translate-y-[2px] group">
              <div className="p-3">
                <div className="h-52 md:h-60 flex items-center justify-center overflow-hidden rounded-[8px] border" style={{ backgroundColor: 'var(--clay-subtle)', borderColor: 'rgba(176, 122, 79, 0.28)' }}>
                  <StylistAvatar name={stylist.name} avatarUrl={stylist.avatarUrl} />
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-display text-[20px]" style={{ color: 'var(--ink-dark)', fontWeight: 500 }}>{stylist.name}</h3>
                <p className="font-body text-[10px] tracking-[3px] uppercase mb-2" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{stylist.role}</p>
                <div className="flex items-center gap-1.5 mb-2">
                  <Star size={14} fill="var(--clay)" stroke="var(--clay)" />
                  <span className="font-body text-[13px]" style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>{stylist.rating} ({stylist.totalReviews} reviews)</span>
                </div>
                <p className="font-body text-[13px] line-clamp-2" style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{stylist.bio}</p>
              </div>
            </div>
          </FadeUp>
        ))}
      </div>
    </section>
  );
}

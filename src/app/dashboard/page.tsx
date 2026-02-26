'use client';

import * as React from 'react';
import { useEffect, useMemo, useState } from 'react';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';

/* ---------------- TYPES ---------------- */

type Investor = {
  id: number;
  name: string;
  amount: number;
  spv: string;
  createdAt: number;
};

const STORAGE_KEY = 'beingbigg_funding_desk_v3';

/* ---------------- UTILITIES ---------------- */

function formatCurrency(n: number) {
  return n.toLocaleString(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });
}

function formatShortCurrency(n: number) {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n}`;
}

function formatDate(ts: number) {
  return new Date(ts).toLocaleString();
}

/* ---------------- COMPONENT ---------------- */

export default function DashboardPage() {
  const totalTarget = 4_500_000;
  const defaultTotalRaised = 1_250_000;

  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [open, setOpen] = useState(false);

  const [investorName, setInvestorName] = useState('');
  const [investmentAmount, setInvestmentAmount] = useState('');
  const [selectedSPV, setSelectedSPV] = useState('');
  const [customSPV, setCustomSPV] = useState('');

  const [spvList, setSpvList] = useState<string[]>([
    'SPV Alpha LLC',
    'SPV Bravo LLC'
  ]);

  const [totalRaised, setTotalRaised] = useState(defaultTotalRaised);
  const [investors, setInvestors] = useState<Investor[]>([]);

  /* ---------------- THEME ---------------- */

  useEffect(() => {
    const saved = localStorage.getItem('bbigg_theme') as
      | 'dark'
      | 'light'
      | null;

    const initial = saved || 'dark';
    setTheme(initial);
    document.documentElement.classList.toggle('dark', initial === 'dark');
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('bbigg_theme', next);
    document.documentElement.classList.toggle('dark', next === 'dark');
  };

  /* ---------------- STORAGE ---------------- */

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed.totalRaised) setTotalRaised(parsed.totalRaised);
    if (parsed.investors) setInvestors(parsed.investors);
    if (parsed.spvList) setSpvList(parsed.spvList);
  }, []);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ totalRaised, investors, spvList })
    );
  }, [totalRaised, investors, spvList]);

  /* ---------------- CALCULATIONS ---------------- */

  const numericAmount = Number(investmentAmount || 0);
  const remainingCapacity = Math.max(0, totalTarget - totalRaised);
  const percent = Math.min(100, Math.round((totalRaised / totalTarget) * 100));

  const investmentLevel = useMemo(() => {
    if (percent >= 100) return 'Fully Funded';
    if (percent >= 76) return 'Capital Acceleration';
    if (percent >= 51) return 'Expansion Level';
    if (percent >= 26) return 'Growth Level';
    return 'Seed Level';
  }, [percent]);

  const isInvalid =
    !investorName ||
    !Number.isFinite(numericAmount) ||
    numericAmount <= 0 ||
    numericAmount > remainingCapacity;

  const capClosed = remainingCapacity === 0;

  /* ---------------- CHART ---------------- */

  const chartData = useMemo(() => {
    const ordered = [...investors].sort((a, b) => a.createdAt - b.createdAt);
    const points: { name: string; value: number }[] = [];
    let running = defaultTotalRaised;

    points.push({ name: 'Start', value: running });

    ordered.forEach((inv, idx) => {
      running += inv.amount;
      points.push({
        name: `Investment ${idx + 1}`,
        value: running
      });
    });

    return points;
  }, [investors]);

  /* ---------------- SUBMIT ---------------- */

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isInvalid || capClosed) return;

    const finalSPV = selectedSPV === 'custom' ? customSPV : selectedSPV;

    if (selectedSPV === 'custom' && customSPV) {
      setSpvList((prev) =>
        prev.includes(customSPV) ? prev : [...prev, customSPV]
      );
    }

    const amount = Math.floor(numericAmount);

    setTotalRaised((prev) => prev + amount);

    setInvestors((prev) => [
      {
        id: Date.now(),
        name: investorName,
        amount,
        spv: finalSPV,
        createdAt: Date.now()
      },
      ...prev
    ]);

    setInvestorName('');
    setInvestmentAmount('');
    setSelectedSPV('');
    setCustomSPV('');
    setOpen(false);
  };

  /* ---------------- UI ---------------- */

  return (
    <div className='min-h-screen bg-gray-100 p-8 text-gray-900 dark:bg-[#0C1016] dark:text-[#E6EAF2]'>
      {/* ===== HEADER ===== */}
      <div className='mb-10 flex items-center justify-between'>
        <div>
          <h1 className='text-2xl font-semibold'>
            Being BIGG — SPV Licensing Capital Desk
          </h1>
          <p className='mt-1 text-sm text-gray-500 dark:text-[#8B95A7]'>
            Executive Capital Management Overview
          </p>
        </div>

        <Button
          variant='outline'
          onClick={toggleTheme}
          className='border-[#C6A63A] text-[#C6A63A]'
        >
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </Button>
      </div>

      {/* ===== CAPITAL HERO ===== */}
      <Card className='mb-10 bg-white shadow-xl dark:bg-[#131922]'>
        <CardContent className='p-8'>
          <div className='flex flex-wrap justify-between gap-6'>
            <div>
              <div className='text-sm tracking-wider text-gray-500 uppercase dark:text-[#8B95A7]'>
                Total Capital Raised
              </div>

              <div className='mt-2 text-4xl font-bold'>
                {formatCurrency(totalRaised)}
              </div>

              <div className='mt-1 text-lg text-gray-500 dark:text-[#8B95A7]'>
                of {formatCurrency(totalTarget)}
              </div>

              <div className='mt-4 text-sm text-gray-500 dark:text-[#8B95A7]'>
                {percent}% funded • {investmentLevel}
              </div>
            </div>

            <div className='w-full lg:w-1/2'>
              <div className='h-4 overflow-hidden rounded-full bg-gray-200 dark:bg-[#1F2835]'>
                <div
                  style={{ width: `${percent}%` }}
                  className='h-full bg-gradient-to-r from-[#B38B1D] to-[#D4AF37]'
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ===== MAIN GRID ===== */}
      <div className='grid grid-cols-1 gap-8 xl:grid-cols-3'>
        {/* LEFT SIDE */}
        <div className='space-y-8 xl:col-span-2'>
          <Card className='bg-white shadow-lg dark:bg-[#131922]'>
            <CardHeader>
              <CardTitle>Funding Growth</CardTitle>
            </CardHeader>
            <CardContent className='h-80'>
              <ResponsiveContainer width='100%' height='100%'>
                <LineChart data={chartData}>
                  <CartesianGrid stroke='#2A3342' />
                  <XAxis dataKey='name' />
                  <YAxis
                    tickFormatter={(v) => formatShortCurrency(Number(v))}
                  />
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                  <Line
                    type='monotone'
                    dataKey='value'
                    stroke='#D4AF37'
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className='bg-white shadow-lg dark:bg-[#131922]'>
            <CardHeader>
              <CardTitle>Recent Investors</CardTitle>
            </CardHeader>
            <CardContent>
              {investors.length === 0 ? (
                <div className='text-gray-500 dark:text-[#8B95A7]'>
                  No investments yet
                </div>
              ) : (
                investors.map((inv) => (
                  <div
                    key={inv.id}
                    className='border-b border-gray-200 py-4 dark:border-[#1F2835]'
                  >
                    <div className='flex justify-between font-medium'>
                      <span>{inv.name}</span>
                      <span>{formatCurrency(inv.amount)}</span>
                    </div>
                    <div className='text-sm text-gray-500 dark:text-[#8B95A7]'>
                      {inv.spv}
                    </div>
                    <div className='text-xs text-gray-400 dark:text-[#6B7280]'>
                      {formatDate(inv.createdAt)}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT ACTION PANEL */}
        <div>
          <Card className='bg-white shadow-lg dark:bg-[#131922]'>
            <CardHeader>
              <CardTitle>Add New Investor</CardTitle>
            </CardHeader>
            <CardContent>
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button className='w-full bg-[#C6A63A] text-black'>
                    Launch Investment Form
                  </Button>
                </DialogTrigger>

                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>New Investment</DialogTitle>
                  </DialogHeader>

                  <form onSubmit={handleSubmit} className='space-y-4'>
                    <div>
                      <Label>Investor Name</Label>
                      <Input
                        value={investorName}
                        onChange={(e) => setInvestorName(e.target.value)}
                      />
                    </div>

                    <div>
                      <Label>Investment Amount</Label>
                      <Input
                        type='number'
                        value={investmentAmount}
                        onChange={(e) => setInvestmentAmount(e.target.value)}
                      />
                    </div>

                    <div>
                      <Label>Select SPV</Label>
                      <Select onValueChange={setSelectedSPV}>
                        <SelectTrigger>
                          <SelectValue placeholder='Select SPV' />
                        </SelectTrigger>
                        <SelectContent>
                          {spvList.map((spv) => (
                            <SelectItem key={spv} value={spv}>
                              {spv}
                            </SelectItem>
                          ))}
                          <SelectItem value='custom'>Add New SPV</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {selectedSPV === 'custom' && (
                      <div>
                        <Label>New SPV Name</Label>
                        <Input
                          value={customSPV}
                          onChange={(e) => setCustomSPV(e.target.value)}
                        />
                      </div>
                    )}

                    <Button
                      type='submit'
                      className='w-full bg-[#C6A63A] text-black'
                      disabled={isInvalid}
                    >
                      Submit Investment
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

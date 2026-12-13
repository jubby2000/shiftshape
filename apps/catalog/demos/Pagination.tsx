'use client';
import { useState } from 'react';
import { Pagination, List } from '@shiftshape/core';
import { Section } from './Section';

const customers = Array.from({ length: 47 }, (_, i) => {
  const first = ['Ava', 'Ben', 'Chloe', 'Dev', 'Elena', 'Felix', 'Gia', 'Hugo', 'Isla', 'Jonah'][i % 10];
  const last = ['Reyes', 'Novak', 'Osei', 'Larsen', 'Ito', 'Brennan', 'Costa', 'Weber'][i % 8];
  return { id: i + 1, title: `${first} ${last}`, subtitle: `${first.toLowerCase()}.${last.toLowerCase()}@example.com` };
});

export default function PaginationDemo() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(6);
  const [c, setC] = useState(10);
  const [page, setPage] = useState(1);
  const perPage = 8;
  const total = Math.ceil(customers.length / perPage);
  return (
    <>
      <Section title="Few pages">
        <Pagination page={a} totalPages={5} onPageChange={setA} />
      </Section>
      <Section title="Many pages, middle" note="siblingCount 1 (default)">
        <Pagination page={b} totalPages={20} onPageChange={setB} />
      </Section>
      <Section title="siblingCount 2">
        <Pagination page={c} totalPages={40} onPageChange={setC} siblingCount={2} />
      </Section>
      <Section title="Single page">
        <Pagination page={1} totalPages={1} onPageChange={() => {}} />
      </Section>
      <Section title="In context" note="Paged customer list" layout="block">
        <div className="flex max-w-md flex-col gap-4">
          <List aria-label="Customers" items={customers.slice((page - 1) * perPage, page * perPage)} />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="opacity-70">
              {(page - 1) * perPage + 1}–{Math.min(page * perPage, customers.length)} of {customers.length}
            </span>
            <Pagination page={page} totalPages={total} onPageChange={setPage} />
          </div>
        </div>
      </Section>
    </>
  );
}

'use client';
import { useRef, useState } from 'react';
import { TextField, Icon, Button, Card, Row } from '@shiftshape/core';
import { Section } from './Section';

export default function TextFieldDemo() {
  const [email, setEmail] = useState('maya@');
  const [bio, setBio] = useState('Product designer in Portland. Previously at Figma and Linear.');
  const emailInvalid = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  const [subject, setSubject] = useState('Hi , your interview is confirmed');
  const subjectRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  // Insert a token at the cursor, then put the cursor after it.
  const insert = (token: string) => {
    const el = subjectRef.current;
    if (!el) return;
    const start = el.selectionStart ?? subject.length;
    const end = el.selectionEnd ?? start;
    const next = subject.slice(0, start) + token + subject.slice(end);
    setSubject(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };
  return (
    <>
      <Section title="Basic" layout="grid">
        <TextField label="Full name" placeholder="Ada Lovelace" />
        <TextField label="Company" defaultValue="Northwind Traders" description="Shown on invoices." />
        <TextField aria-label="Search title" placeholder="No visible label" />
      </Section>
      <Section title="Types" layout="grid">
        <TextField label="Email" type="email" defaultValue="omar.haddad@fastmail.com" />
        <TextField label="Password" type="password" defaultValue="hunter2hunter2" />
        <TextField label="Website" type="url" placeholder="https://" />
        <TextField label="Phone" type="tel" placeholder="(555) 010-2048" />
      </Section>
      <Section title="Adornments" layout="grid">
        <TextField label="Search" iconStart={<Icon name="search" />} placeholder="Find files" />
        <TextField label="Price" prefix="$" defaultValue="49.00" />
        <TextField label="Weight" suffix="kg" defaultValue="2.4" />
        <TextField label="Domain" prefix="https://" suffix=".shop" defaultValue="lunabakery" />
      </Section>
      <Section title="Multiline + count" layout="grid">
        <TextField label="Bio" isMultiline rows={3} value={bio} onChange={setBio} maxLength={160} showCount />
        <TextField label="Notes" isMultiline rows={4} placeholder="Add delivery instructions" />
      </Section>
      <Section title="States" layout="grid">
        <TextField label="Email" isRequired value={email} onChange={setEmail} isInvalid={emailInvalid} errorMessage="Enter a valid email address." />
        <TextField label="Disabled" isDisabled defaultValue="Locked by admin" />
        <TextField label="Read-only" isReadOnly defaultValue="ACCT-00412-US" />
        <TextField label="Required" isRequired placeholder="Required field" />
      </Section>
      <Section title="Cursor and selection" note="inputRef reaches the real <input>: insert a token where the cursor is" layout="block">
        <div className="max-w-lg">
          <TextField label="Subject" value={subject} onChange={setSubject} inputRef={subjectRef} />
          <div className="mt-3">
            <Row>
              <Button size="sm" variant="outline" onPress={() => insert('{first_name}')}>Insert first name</Button>
              <Button size="sm" variant="outline" onPress={() => insert('{company}')}>Insert company</Button>
              <Button size="sm" variant="ghost" onPress={() => subjectRef.current?.select()}>Select all</Button>
            </Row>
          </div>
        </div>
      </Section>
      <Section title="In context" note="Shipping address form" layout="block">
        <div className="max-w-lg">
          <Card title="Shipping address" actions={<><Button variant="ghost">Cancel</Button><Button>Save address</Button></>}>
            <div className="grid grid-cols-2 gap-4">
              <TextField label="First name" defaultValue="Lena" />
              <TextField label="Last name" defaultValue="Fischer" />
              <div className="col-span-2">
                <TextField label="Street address" defaultValue="1450 Market St, Apt 9" />
              </div>
              <TextField label="City" defaultValue="San Francisco" />
              <TextField label="ZIP" defaultValue="94103" maxLength={5} />
            </div>
          </Card>
        </div>
      </Section>
    </>
  );
}

'use client';
import { useState } from 'react';
import { Button, Card, Column, FileField, toast } from '@shiftshape/core';
import { Section } from './Section';

export default function FileFieldDemo() {
  const [resume, setResume] = useState<File[]>([]);
  return (
    <>
      <Section title="Single file" layout="block">
        <div className="max-w-md">
          <FileField label="Resume" description="PDF or DOCX, up to 5 MB" accept={['application/pdf', '.docx']} maxSize={5 * 1024 * 1024} value={resume} onChange={setResume} />
        </div>
      </Section>
      <Section title="Multiple files" layout="block">
        <div className="max-w-md">
          <FileField label="Photos" description="Any image" accept={['image/*']} allowsMultiple />
        </div>
      </Section>
      <Section title="States" layout="grid">
        <FileField label="Disabled" isDisabled />
        <FileField label="Invalid" isInvalid errorMessage="Attach at least one file." />
      </Section>
      <Section title="In context" note="Inside a form card" layout="block">
        <div className="max-w-md">
          <Card
            title="Apply"
            subtitle="Senior Frontend Engineer"
            actions={<Button onPress={() => toast({ title: `Sending ${resume.length} file(s)` })}>Send application</Button>}
          >
            <Column role="form">
              <FileField label="Resume" accept={['application/pdf', '.docx']} value={resume} onChange={setResume} />
              <FileField label="Portfolio (optional)" allowsMultiple />
            </Column>
          </Card>
        </div>
      </Section>
    </>
  );
}

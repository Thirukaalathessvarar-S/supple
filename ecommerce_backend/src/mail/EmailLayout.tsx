import type { ReactNode } from 'react';
import { Body, Container, Head, Html, Preview, Tailwind, Text } from '@react-email/components';

type EmailLayoutProps = { preview: string; footer: string; children: ReactNode };

// the shell every shop email shares , <Tailwind> turns the classes into inline styles mail apps understand
export function EmailLayout({ preview, footer, children }: EmailLayoutProps) {
    return (
        <Html>
            <Head />
            <Preview>{preview}</Preview>
            <Tailwind>
                <Body className="bg-[#f6f4f1] font-sans text-[#151823]">
                    <Container className="bg-white max-w-[520px] my-[24px] mx-auto py-[24px] px-[24px] rounded-[8px]">
                        {children}
                        <Text className="text-[12px] text-[#6b6b6b] mt-[24px]">{footer}</Text>
                    </Container>
                </Body>
            </Tailwind>
        </Html>
    );
}

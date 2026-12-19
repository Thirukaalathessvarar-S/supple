import { Button, Text } from '@react-email/components';
import { render } from '@react-email/render';
import { EmailLayout } from './EmailLayout.js';

type ResetPasswordEmailProps = { name: string; link: string };

// the email with the one-time link to choose a new password
export function ResetPasswordEmail({ name, link }: ResetPasswordEmailProps) {
    return (
        <EmailLayout preview="Reset your password" footer="If you did not ask for this, ignore this email. Your password stays the same.">
            <Text className="text-[16px]">{`Hi ${name || 'there'},`}</Text>
            <Text className="text-[18px] font-bold">Reset your password</Text>
            <Text className="text-[14px] text-[#6b6b6b]">Tap the button to choose a new password. The link works for 15 minutes and only once.</Text>
            <Button href={link} className="bg-[#151823] text-white text-[14px] no-underline py-[10px] px-[18px] rounded-[6px] mt-[8px]">
                Choose a new password
            </Button>
        </EmailLayout>
    );
}

// the subject and the finished html , ready for mailer.send
export async function resetPasswordEmail(name: string, link: string) {
    return {
        subject: 'Reset your password',
        html: await render(<ResetPasswordEmail name={name} link={link} />),
    };
}

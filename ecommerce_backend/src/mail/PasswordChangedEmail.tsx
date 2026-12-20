import { Button, Text } from '@react-email/components';
import { render } from '@react-email/render';
import { EmailLayout } from './EmailLayout.js';

type PasswordChangedEmailProps = { name: string; link: string };

// sent after a password change , so the owner hears about it even when someone else made it
export function PasswordChangedEmail({ name, link }: PasswordChangedEmailProps) {
    return (
        <EmailLayout preview="Your password was changed" footer="If you changed it yourself, you can ignore this email.">
            <Text className="text-[16px]">{`Hi ${name || 'there'},`}</Text>
            <Text className="text-[18px] font-bold">Your password was changed</Text>
            <Text className="text-[14px] text-[#6b6b6b]">The password for your account was just changed and your other devices were logged out. If this was not you, choose a new password now to get your account back.</Text>
            <Button href={link} className="bg-[#151823] text-white text-[14px] no-underline py-[10px] px-[18px] rounded-[6px] mt-[8px]">
                This was not me
            </Button>
        </EmailLayout>
    );
}

// the subject and the finished html , ready for mailer.send
export async function passwordChangedEmail(name: string, link: string) {
    return {
        subject: 'Your password was changed',
        html: await render(<PasswordChangedEmail name={name} link={link} />),
    };
}

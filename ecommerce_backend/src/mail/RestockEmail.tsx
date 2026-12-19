import { Button, Img, Text } from '@react-email/components';
import { render } from '@react-email/render';
import { EmailLayout } from './EmailLayout.js';

export type RestockEmailProduct = { _id: any; title: string; images?: string[] };

type RestockEmailProps = { name: string; product: RestockEmailProduct; shopUrl: string };

// the email a "notify me" shopper gets when the product is back
export function RestockEmail({ name, product, shopUrl }: RestockEmailProps) {
    const image = product.images?.[0];
    return (
        <EmailLayout preview={`${product.title} is back in stock`} footer="You get this because you tapped Notify me on this product. We only email you once for it.">
            <Text className="text-[16px]">{`Hi ${name || 'there'},`}</Text>
            <Text className="text-[18px] font-bold">{`${product.title} is back in stock`}</Text>
            {image && <Img src={image} alt={product.title} width="200" className="rounded-[8px]" />}
            <Button href={`${shopUrl}/product/${product._id}`} className="bg-[#151823] text-white text-[14px] no-underline py-[10px] px-[18px] rounded-[6px] mt-[16px]">
                View product
            </Button>
        </EmailLayout>
    );
}

// the subject and the finished html , ready for mailer.send
export async function restockEmail(name: string, product: RestockEmailProduct, shopUrl: string) {
    return {
        subject: `${product.title} is back in stock`,
        html: await render(<RestockEmail name={name} product={product} shopUrl={shopUrl} />),
    };
}

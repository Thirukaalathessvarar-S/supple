import { Button, Column, Hr, Img, Row, Text } from '@react-email/components';
import { render } from '@react-email/render';
import { EmailLayout } from './EmailLayout.js';
import { orderNumber } from '../common/utils/orderNumber.js';

export type OrderEmailKind = 'placed' | 'shipped' | 'cancelled';

export type OrderEmailOrder = {
    _id: any;
    orderNumber?: number;
    items: { title: string; image?: string; price: number; quantity: number }[];
    address: { name: string; address: string; landmark?: string; city: string; state: string; pincode: string };
    deliveryFee: number;
    discount: number;
    total: number;
    expectedDelivery?: Date;
};

type OrderEmailProps = { kind: OrderEmailKind; name: string; order: OrderEmailOrder; shopUrl: string };

const rupees = (value: number) => `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const shortDate = (date: Date) => new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// what changes between the three emails , the rest of the layout is shared
const texts: { [kind: string]: { subject: string; heading: string; intro: (order: OrderEmailOrder) => string } } = {
    placed: {
        subject: 'is placed',
        heading: 'Thanks for your order',
        intro: (order) => order.expectedDelivery ? `It should arrive by ${shortDate(order.expectedDelivery)}.` : 'We will tell you when it ships.',
    },
    shipped: {
        subject: 'has shipped',
        heading: 'Your order is on its way',
        intro: (order) => order.expectedDelivery ? `It should arrive by ${shortDate(order.expectedDelivery)}.` : 'It should reach you soon.',
    },
    cancelled: {
        subject: 'is cancelled',
        heading: 'Your order is cancelled',
        intro: () => 'The items below will not be delivered.',
    },
};

export function OrderEmail({ kind, name, order, shopUrl }: OrderEmailProps) {
    const text = texts[kind];
    const number = `#${orderNumber(order._id, order.orderNumber)}`;
    const address = order.address;
    return (
        <EmailLayout preview={`Order ${number} ${text.subject}`} footer="You get this because you have an order in our shop.">
            <Text className="text-[16px]">{`Hi ${name || 'there'},`}</Text>
            <Text className="text-[18px] font-bold mb-[0px]">{text.heading}</Text>
            <Text className="text-[14px] text-[#6b6b6b] mt-[4px]">{`Order ${number} · ${text.intro(order)}`}</Text>
            <Hr className="border-[#e8e4de] my-[16px]" />
            {order.items.map((item, index) => (
                <Row key={index} className="mb-[12px]">
                    <Column className="w-[64px] align-top">
                        {item.image && <Img src={item.image} alt={item.title} width="56" height="56" className="rounded-[6px]" />}
                    </Column>
                    <Column className="align-top">
                        <Text className="text-[14px] m-[0px]">{item.title}</Text>
                        <Text className="text-[12px] text-[#6b6b6b] m-[0px]">{`Qty ${item.quantity}`}</Text>
                    </Column>
                    <Column className="align-top text-right">
                        <Text className="text-[14px] m-[0px]">{rupees(item.price * item.quantity)}</Text>
                    </Column>
                </Row>
            ))}
            <Hr className="border-[#e8e4de] my-[16px]" />
            {order.deliveryFee > 0 && <Text className="text-[14px] m-[0px] text-right">{`Delivery ${rupees(order.deliveryFee)}`}</Text>}
            {order.discount > 0 && <Text className="text-[14px] m-[0px] text-right">{`Discount -${rupees(order.discount)}`}</Text>}
            <Text className="text-[16px] font-bold mt-[4px] text-right">{`Total ${rupees(order.total)}`}</Text>
            {kind !== 'cancelled' && (
                <Text className="text-[13px] text-[#6b6b6b]">
                    {`Delivering to ${address.name}, ${address.address}${address.landmark ? `, ${address.landmark}` : ''}, ${address.city}, ${address.state} ${address.pincode}`}
                </Text>
            )}
            <Button href={`${shopUrl}/order`} className="bg-[#151823] text-white text-[14px] no-underline py-[10px] px-[18px] rounded-[6px] mt-[8px]">
                View order
            </Button>
        </EmailLayout>
    );
}

// the subject and the finished html , ready for mailer.send
export async function orderEmail(kind: OrderEmailKind, name: string, order: OrderEmailOrder, shopUrl: string) {
    return {
        subject: `Order #${orderNumber(order._id, order.orderNumber)} ${texts[kind].subject}`,
        html: await render(<OrderEmail kind={kind} name={name} order={order} shopUrl={shopUrl} />),
    };
}

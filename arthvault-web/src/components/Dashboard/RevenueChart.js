import React from 'react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';

const revenue_data = [
    {
        'value': 23,
        'month': 'Sep'
    },
    {
        'value': 50,
        'month': 'Oct'
    },
    {
        'value': 70,
        'month': 'Nov'
    },
    {
        'value': 85,
        'month': 'Dec'
    },
    {
        'value': 110,
        'month': 'Jan'
    }
]

function RevenueChart() {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart
                width={500}
                height={300}
                data={revenue_data}
                margin={{
                    top: 5,
                    right: 30,
                    left: 20,
                    bottom: 5,
                }}
            >
                <XAxis dataKey="month" tickLine={false} axisLine={false} style={{fontSize: '12px', fontWeight: '300', color: '#000000'}} />
                <YAxis tickLine={false} axisLine={false} style={{fontSize: '12px', fontWeight: '300', color: '#000000'}} width={20} tickCount={6} />
                <Line type="monotone" dataKey="value" stroke="#192b40" strokeWidth={2} dot={{ fill: '#192b40', strokeWidth: 2 }} />
            </LineChart>
        </ResponsiveContainer>
    )
}

export default RevenueChart;

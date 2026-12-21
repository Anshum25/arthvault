import React, { useEffect, useState } from 'react';
import axios from 'axios';

const REQUEST_BASE_URL = process.env.REACT_APP_REQUEST_BASE_URL;

function SuperUsers({ token }) {

    const [users, setUsers] = useState([]);
    useEffect(() => {
        axios.get(`${REQUEST_BASE_URL}/admin/getsuser?token=${token}`).then((response) => {
            setUsers(response.data.users);
        }).catch((error) => {
            setUsers([]);
        })
    }, []);

    return (
        <div className='users-list'>
            <p>Super Users</p>
            <table>
                <thead>
                    <tr>
                        <th>PAN</th>
                        <th>Name</th>
                        <th>Mobile</th>
                        <th>Email Address</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((u, index) => {
                        return <tr key={index}>
                            <td>{u.pan}</td>
                            <td>{u.name}</td>
                            <td>{u.mobile}</td>
                            <td>{u.email}</td>
                        </tr>
                    })}
                </tbody>
            </table>
        </div>
    )
}

export default SuperUsers;

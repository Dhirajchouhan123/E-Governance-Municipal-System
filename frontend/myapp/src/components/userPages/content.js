import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../context';
import ComplaintIndividual from './complaintIndividual';
import axios from 'axios';

export default function ComplaintSection() {

    const { value } = useContext(UserContext);

    const navigate = useNavigate();

    const [data, setData] = useState([]);

    useEffect(() => {

        if (value.loading) {
            return;
        }

        if (!value.exists) {
            navigate('/login');
            return;
        }

        if (!value.user_id) {
            console.log("User ID not available");
            return;
        }

        fetchComplaints(value.user_id);

    }, [
        value.loading,
        value.exists,
        value.user_id,
        navigate
    ]);

    const fetchComplaints = async (id) => {

        try {

            console.log("Fetching complaints for user:", id);

            const response = await axios.post(
                '/complaint/fetchusercomplaints',
                {
                    id: id
                }
            );

            console.log(
                "COMPLAINT RESPONSE:",
                response.data
            );

            setData(response.data);

        } catch (error) {

            console.error(
                "FETCH COMPLAINTS ERROR:",
                error.response?.status,
                error.response?.data || error.message
            );

            if (error.response?.status === 401) {
                console.log("Authentication expired. Redirecting to login.");

                navigate('/login');
            }
        }
    };

    return (
        <div className="mt-[70px] py-8 bg-[#171717] min-h-[700px] flex flex-col items-center justify-start gap-4">

            {data?.map((complaint, index) => (
                <ComplaintIndividual
                    key={complaint._id || index}
                    data={complaint}
                />
            ))}

        </div>
    );
}
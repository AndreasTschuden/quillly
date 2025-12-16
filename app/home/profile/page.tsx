"use client"
import React from 'react';
import { useEffect, useState } from 'react';
import { supabase } from "@/lib/supabaseClient";

const Profile = () => {

      const [session, setSession] = useState<unknown>(null);
      const [uder, setUser] = useState<unknown>(null);
      const [loading, setLoading] = useState(true);
      console.log(session);

      useEffect(() => {
      const getSession = async () => {
        supabase.auth.getSession().then(({ data: { session } }) => {
          setSession(session ?? null);
        }); 
      }
      const getUser = async () => {
            const fetchPosts = async () => {
              const { data, error } = await supabase
                .from('users')
                .select('username, created_at, is_deleted, email, profile_picture');
        
              if (error) {
                console.error(error);
              } else if (data) {
                setUser(data);
                setLoading(false);
              }
            };
            getUser();
            getSession();
      }}, []);
    

  return
}

export default Profile
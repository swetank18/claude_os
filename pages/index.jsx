import Head from 'next/head';
import React from 'react';
import App from '../claude-project-os.jsx';

export default function Home() {
  return (
    <>
      <Head>
        <title>ClaudeOS — Dev</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <App />
    </>
  );
}

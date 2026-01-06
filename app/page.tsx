export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center text-center px-6">
      <h1 className="text-4xl font-bold">Christian Lencsak</h1>
      <p className="mt-4 text-lg text-gray-500">
        Computer Science Student @ Stevens Institute of Technology
      </p>

      <div className="mt-6 flex gap-4">
        <a
          href="/resume.pdf"
          className="px-4 py-2 bg-black text-white rounded"
        >
          Resume
        </a>
        <a
          href="https://github.com/yourusername"
          className="px-4 py-2 border rounded"
        >
          GitHub
        </a>
      </div>
    </main>
  );
}

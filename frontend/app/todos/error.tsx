"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void; }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="p-4 max-w-xl mx-auto flex flex-col items-center justify-center my-10 border border-black bg-red-50">
      <h2 className="text-xl font-bold text-red-600 mb-2">문제가 발생했습니다</h2>
      <p className="text-black mb-4">데이터를 불러오는 중 오류가 발생했습니다</p>
      <button
        onClick={() => reset()}
        className="bg-black text-white p-2 font-bold border border-black"
      >
        다시 시도
      </button>
    </div>
  );
}

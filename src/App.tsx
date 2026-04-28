/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Game } from "./components/Game";

export default function App() {
  return (
    <main className="relative selection:bg-neutral-200 min-h-screen selection:text-black">
      {/* Decorative background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-50/50 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neutral-100 rounded-full blur-[120px]" />
      </div>
      
      <Game />
    </main>
  );
}


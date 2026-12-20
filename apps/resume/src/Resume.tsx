import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import Contact from "./components/Contact";
import Education from "./components/Education";
import Experiences from "./components/Experiences";
import { Header } from "./components/Header";
import Hobbies from "./components/Hobbies";
import Languages from "./components/Languages";
import Skills from "./components/Skills";
import Summary from "./components/Summary";

const PAGE_HEIGHT_MM = 297;
const PAGE_HEIGHT_PX = (PAGE_HEIGHT_MM * 96) / 25.4;

function usePageCount() {
  const sidebarRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const [pageCount, setPageCount] = useState(1);

  useLayoutEffect(() => {
    const columns = [sidebarRef.current, mainRef.current].filter(
      (el): el is HTMLDivElement => el !== null,
    );
    const update = () => {
      const height = Math.max(...columns.map((el) => el.offsetHeight));
      setPageCount(Math.max(1, Math.ceil(height / PAGE_HEIGHT_PX)));
    };
    update();
    const observer = new ResizeObserver(update);
    for (const el of columns) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { sidebarRef, mainRef, pageCount };
}

export default function Resume() {
  const { sidebarRef, mainRef, pageCount } = usePageCount();

  return (
    <div
      className="resume-page relative flex flex-row bg-[linear-gradient(to_right,#C5BBA8_30%,#FFFFFF_30%)] text-xs/4.5 font-[Helvetica,Arial,sans-serif]"
      data-testid="resume-page"
      style={{ minHeight: `${pageCount * PAGE_HEIGHT_MM}mm` }}
    >
      {Array.from({ length: pageCount - 1 }, (_, i) => (
        <div
          key={`page-break-${i + 2}`}
          className="page-break no-print"
          style={{ top: `${(i + 1) * PAGE_HEIGHT_MM}mm` }}
          data-label={`Page ${i + 2}`}
        />
      ))}
      <div ref={sidebarRef} className="flex flex-col px-4 p-4 w-[30%] shrink-0 gap-2">
        <Image
          src="/images/picture.jpg"
          alt="Resume picture"
          width={200}
          height={200}
          unoptimized
          className="h-[200px] w-[200px] rounded-full object-cover object-top justify-self-center self-center mb-4"
        />
        <Contact />
        <Skills />
        <Languages />
        <Hobbies />
      </div>

      <div ref={mainRef} className="flex flex-col p-4 w-[70%] shrink-0">
        <Header />
        <Summary />
        <Experiences />
        <Education />
      </div>
    </div>
  );
}

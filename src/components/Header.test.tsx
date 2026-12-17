import { render } from "@testing-library/react";
import { Header } from "@/components/Header";

jest.mock("@/lib/auth/AuthContext", () => ({
  useAuth: () => ({
    user: {
      _id: "u1",
      email: "sergey.petrov96@example.com",
      selectedCourses: [],
      courseProgress: [],
    },
    logout: jest.fn(),
  }),
  // NavBar берёт пользователя мягко: в шапке навигация рендерится в обоих состояниях.
  useOptionalAuth: () => ({
    user: {
      _id: "u1",
      email: "sergey.petrov96@example.com",
      selectedCourses: [],
      courseProgress: [],
    },
  }),
}));

describe("Header", () => {
  it("ставит аватар 50px слева от имени, а стрелку 11px справа", () => {
    render(<Header />);

    const button = document.querySelector("header button[aria-expanded]");
    expect(button).not.toBeNull();

    const children = [...(button as HTMLElement).children];
    // Порядок из макета (фрейм 38:1026): аватар → имя → стрелка.
    // tagName у SVG в jsdom остаётся в нижнем регистре, у HTML — в верхнем.
    expect(children.map((node) => node.tagName.toLowerCase())).toEqual(["svg", "span", "svg"]);

    const [avatar, name, chevron] = children as [SVGElement, HTMLElement, SVGElement];

    expect(name).toHaveTextContent("sergey.petrov96");
    expect(avatar.getAttribute("class")).toContain("size-[50px]");
    expect(avatar.getAttribute("class")).toContain("shrink-0");
    expect(chevron.getAttribute("class")).toContain("size-[11px]");
    expect(chevron.getAttribute("class")).toContain("shrink-0");
  });
});

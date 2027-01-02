import { describe, expect, it } from "vitest";

import {
  checkForm,
  missingWords,
  checkRequired,
  emptyCustomerType,
  formFrom,
  guessKind,
  intentFrom,
  intentOf,
  isComplete,
  splitList,
  withDefaults,
  websiteFrom,
  websiteIn,
  productNamedIn,
  websitesIn,
  type CustomerTypeForm,
  type ProductForm,
} from "./product";

const form = (change: Partial<ProductForm> = {}): ProductForm => ({
  ...formFrom(intentOf({})),
  name: "LabSprint",
  oneLiner: "Short lessons with labs.",
  description: "A web app for learning Docker.",
  category: "Learning platform",
  customerTypes: [
    {
      ...emptyCustomerType(),
      name: "Bootcamps & schools",
      description: "They teach DevOps.",
      signals: "Runs a DevOps course\n\n  Hires teachers ",
    },
  ],
  ...change,
});

describe("checkForm", () => {
  it("asks for every required part of an empty product", () => {
    const errors = checkForm(formFrom(intentOf({})));
    expect(Object.keys(errors).map((key) => key.split(".").pop())).toEqual([
      "name",
      "oneLiner",
      "description",
      "category",
      "name",
      "description",
      "signals",
    ]);
  });

  it("accepts a complete product", () => {
    expect(checkForm(form())).toEqual({});
  });

  it("needs a country for cities, because a city name alone is ambiguous", () => {
    expect(checkForm(form({ scope: "cities", cities: ["London"] }))).toEqual({
      countries: "Pick the country of those cities.",
    });
  });

  it("rejects a website that is not a web address", () => {
    expect(checkForm(form({ website: "my shop" })).website).toBeTruthy();
    expect(checkForm(form({ website: "javascript:alert(1)" })).website).toBeTruthy();
  });
});

describe("checkRequired", () => {
  const bare = (change: Partial<ProductForm> = {}) =>
    form({
      description: "",
      category: "",
      customerTypes: [{ ...emptyCustomerType(), name: "Bootcamps" }],
      ...change,
    });

  it("blocks an empty product only on the four required rows", () => {
    const errors = checkRequired(formFrom(intentOf({})));
    expect(Object.keys(errors).map((key) => key.split(".").pop())).toEqual([
      "name",
      "oneLiner",
      "name",
    ]);
  });

  it("does not block on a missing description, category or sign of need", () => {
    expect(checkRequired(bare())).toEqual({});
  });

  it("blocks on countries when some countries is chosen and none picked", () => {
    expect(checkRequired(bare({ scope: "countries" })).countries).toBeTruthy();
  });

  it("still blocks on an optional row that is wrong, so the save is not refused later", () => {
    expect(checkRequired(bare({ website: "my shop" })).website).toBeTruthy();
  });
});

describe("withDefaults", () => {
  it("fills description, category and signs of need from the one sentence", () => {
    const filled = withDefaults(
      form({
        oneLiner: "Short lessons with labs.",
        description: "",
        category: "",
        customerTypes: [{ ...emptyCustomerType(), name: "Bootcamps" }],
      }),
    );
    const [type] = filled.customerTypes;
    expect(filled.description).toBe("Short lessons with labs.");
    expect(filled.category).toBe("Short lessons with labs.");
    expect(type.description).toBe("Short lessons with labs.");
    expect(type.signals).toBe("Short lessons with labs.");
  });

  it("keeps a sign of need filled from a long sentence under 200 characters", () => {
    const oneLiner =
      `Short lessons with labs. ${"Each one ends with a small project you can show. ".repeat(5)}`.trim();
    expect(oneLiner.length).toBeGreaterThan(200);
    expect(oneLiner.length).toBeLessThanOrEqual(300);
    const bare = form({
      oneLiner,
      description: "",
      category: "",
      customerTypes: [{ ...emptyCustomerType(), name: "Bootcamps" }],
    });
    const [type] = withDefaults(bare).customerTypes;
    expect(type.signals.length).toBeLessThanOrEqual(200);
    expect(type.signals.startsWith("Short lessons with labs.")).toBe(true);
    expect(checkForm(withDefaults(bare))).toEqual({});
  });

  it("keeps what the founder wrote", () => {
    const filled = withDefaults(form());
    expect(filled.description).toBe("A web app for learning Docker.");
    expect(filled.customerTypes[0].description).toBe("They teach DevOps.");
  });
});

describe("websiteFrom", () => {
  it("adds https to an address typed without it", () => {
    expect(websiteFrom("labsprint.io")).toBe("https://labsprint.io/");
  });
});

describe("websitesIn", () => {
  it("lists each product once, in the order written", () => {
    expect(
      websitesIn(
        "find customers for ledgerly.app, https://northcove.io/pricing and www.ledgerly.app",
      ),
    ).toEqual(["https://ledgerly.app/", "https://northcove.io/pricing"]);
  });
  it("separates addresses joined by a comma", () => {
    expect(websitesIn("ledgerly.app,northcove.io")).toHaveLength(2);
  });
  it("reads an address on a shared host", () => {
    expect(websitesIn("find customers for https://my-app.vercel.app/")).toEqual([
      "https://my-app.vercel.app/",
    ]);
  });
  it("finds none in plain words", () => expect(websitesIn("sell my Node.js course")).toEqual([]));
});

describe("websiteIn", () => {
  it("finds the address inside a sentence", () => {
    expect(websiteIn("I am the founder of labsprint.io, a Docker course.")).toBe(
      "https://labsprint.io/",
    );
    expect(websiteIn("see https://www.example.com/pricing")).toBe(
      "https://www.example.com/pricing",
    );
  });

  it("ignores words that only look like addresses", () => {
    expect(websiteIn("We build with Node.js and Next.js, e.g. dashboards")).toBeNull();
    expect(websiteIn("write to ada@example.com")).toBeNull();
    expect(websiteIn("")).toBeNull();
  });

  it("skips profile and code sites", () => {
    expect(websiteIn("linkedin.com/in/ada, building Acme at acme.io")).toBe("https://acme.io/");
    expect(websiteIn("github.com/ada founder of acme.example.com")).toBe(
      "https://acme.example.com/",
    );
    expect(websiteIn("find me at https://x.com/ada or medium.com/@ada")).toBeNull();
  });

  it("leaves it empty when two sites could be theirs", () => {
    expect(websiteIn("Like apollo.io but cheaper, ours is acme.dev")).toBeNull();
  });

  it("counts the same site twice as one", () => {
    expect(websiteIn("acme.io, see www.acme.io/pricing")).toBe("https://acme.io/");
  });

  it("needs a name before the dot and a space between sentences", () => {
    expect(websiteIn("We are .NET consultants")).toBeNull();
    expect(websiteIn("I sell to startups.So far 3 customers")).toBeNull();
  });
});

describe("intentFrom", () => {
  it("splits signals by line and makes an id from the name", () => {
    const [type] = intentFrom(form()).customer_types;
    expect(type.id).toBe("bootcamps-schools");
    expect(type.signals).toEqual(["Runs a DevOps course", "Hires teachers"]);
  });

  it("keeps a saved id when the type is renamed, so old results still match it", () => {
    const edited = formFrom(intentFrom(form()));
    edited.customerTypes[0].name = "Schools";
    expect(intentFrom(edited).customer_types[0].id).toBe("bootcamps-schools");
  });

  it("gives two types with the same name different ids the API accepts", () => {
    const [type] = form().customerTypes;
    const long = { ...type, name: `${"Very long name ".repeat(6)}` };
    const ids = intentFrom(
      form({ customerTypes: [long, { ...long }, { ...long, name: "مدارس" }] }),
    ).customer_types.map((each) => each.id);
    expect(new Set(ids).size).toBe(3);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9][a-z0-9-]{0,39}$/);
  });

  it("drops places that the chosen scope does not use", () => {
    const { where } = intentFrom(form({ countries: ["PK"], cities: ["Lahore"] }));
    expect(where).toEqual({ scope: "worldwide", countries: [], cities: [] });
  });
});

it("a goal without a product is not ready to search", () => {
  expect(isComplete(intentOf({}))).toBe(false);
  expect(isComplete(intentFrom(form()))).toBe(true);
});

it("splits a pasted list into separate entries", () => {
  expect(splitList(["CTO, Head of Engineering,Founder", "CTO"])).toEqual([
    "CTO",
    "Head of Engineering",
    "Founder",
  ]);
});

describe("missingWords", () => {
  it("names each gap once, in plain words", () => {
    expect(
      missingWords({ name: "x", countries: "x", "type.a.name": "x", "type.b.signals": "x" }),
    ).toEqual(["the product's name", "where your customers are", "a kind of customer"]);
  });
});

describe("guessKind", () => {
  it("guesses a local place from words like clinic, salon or gym", () => {
    expect(guessKind("UK dental clinics")).toBe("place");
    expect(guessKind("Hair salons")).toBe("place");
    expect(guessKind("Pharmacies")).toBe("place");
    expect(guessKind("Restaurants and cafes")).toBe("place");
    expect(guessKind("Dental clinics in Leeds")).toBe("place");
    expect(guessKind("Gyms for women")).toBe("place");
  });

  it("finds the place behind an owner, a practice or a city", () => {
    expect(guessKind("Clinic owners")).toBe("place");
    expect(guessKind("Owners of dental clinics")).toBe("place");
    expect(guessKind("Clinics of Karachi")).toBe("place");
    expect(guessKind("Private clinics Lahore")).toBe("place");
    expect(guessKind("Dental practices")).toBe("place");
    expect(guessKind("Medical centres")).toBe("place");
    expect(guessKind("Medical software")).toBe("company");
    expect(guessKind("Clinics software vendors")).toBe("company");
    expect(guessKind("Law practices")).toBe("company");
    expect(guessKind("Data centers")).toBe("company");
  });

  it("guesses a community from words like meetup, club or forum", () => {
    expect(guessKind("Python meetups")).toBe("community");
    expect(guessKind("Running clubs")).toBe("community");
  });

  it("keeps companies, including ones that sell online or serve places", () => {
    expect(guessKind("Law firms")).toBe("company");
    expect(guessKind("Online stores")).toBe("company");
    expect(guessKind("Clinic software companies")).toBe("company");
    expect(guessKind("Dental software resellers")).toBe("company");
    expect(guessKind("Salon booking agencies")).toBe("company");
    expect(guessKind("")).toBe("company");
  });
});

describe("local places", () => {
  const clinics = (): CustomerTypeForm => ({
    ...form().customerTypes[0],
    kind: "place",
    name: "Dental clinics",
  });

  it("asks for a city when a kind of customer is a local place", () => {
    expect(checkForm(form({ customerTypes: [clinics()] })).cities).toBeTruthy();
    expect(
      checkForm(form({ customerTypes: [clinics()], scope: "countries", countries: ["GB"] })).cities,
    ).toBeTruthy();
    expect(
      checkForm(form({ customerTypes: [clinics()], scope: "cities", countries: ["GB"] })),
    ).toEqual({ cities: "Add at least one city." });
  });

  it("sends the place kind and its cities to the API", () => {
    const intent = intentFrom(
      form({
        customerTypes: [clinics()],
        scope: "cities",
        countries: ["GB"],
        cities: ["London", "Leeds"],
      }),
    );
    expect(intent.customer_types[0].kind).toBe("place");
    expect(intent.where).toEqual({
      scope: "cities",
      countries: ["GB"],
      cities: ["London", "Leeds"],
    });
  });

  it("keeps a place kind and cities when a saved product is edited again", () => {
    const saved = intentFrom(
      form({ customerTypes: [clinics()], scope: "cities", countries: ["GB"], cities: ["Leeds"] }),
    );
    const again = formFrom(saved);
    expect(again.customerTypes[0].kind).toBe("place");
    expect(again.cities).toEqual(["Leeds"]);
    expect(checkForm(again)).toEqual({});
  });
});

describe("productNamedIn", () => {
  const product = (website: string | null) => {
    const empty = intentOf({});
    const filled = intentFrom({ ...formFrom(empty), name: "P", website: website ?? "" });
    return { intent: filled };
  };
  const products = [product("https://adorox.com"), product(null), product("https://ledgerly.app/")];

  it("finds the product whose website the text names", () => {
    expect(productNamedIn("Find dental clinics for www.ledgerly.app", products)).toBe(products[2]);
  });

  it("finds none when the text names no known website", () => {
    expect(productNamedIn("Find dental clinics", products)).toBeNull();
    expect(productNamedIn("Find dental clinics for other.app", products)).toBeNull();
  });
});

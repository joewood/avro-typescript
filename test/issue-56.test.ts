import { avroToTypeScript } from "../src";
import { Schema } from "../src/model";

describe("array of union types (#56)", () => {
    test("wraps a union item type so the array applies to the whole union", () => {
        const schema = {
            type: "record",
            name: "Analysis",
            fields: [
                {
                    name: "detections",
                    type: [
                        "null",
                        {
                            type: "array",
                            items: [
                                { type: "record", name: "MotionDetection", fields: [] },
                                { type: "record", name: "PersonDetection", fields: [] },
                                { type: "record", name: "FaceDetection", fields: [] },
                            ],
                        },
                    ],
                    default: null,
                },
            ],
        } as unknown as Schema;
        const out = avroToTypeScript(schema);
        expect(out).toContain("detections: null | Array<MotionDetection | PersonDetection | FaceDetection>;");
        expect(out).not.toContain("FaceDetection[];");
    });

    test("wraps a union of primitive item types", () => {
        const schema = {
            type: "record",
            name: "Mixed",
            fields: [{ name: "values", type: { type: "array", items: ["string", "int"] } }],
        } as unknown as Schema;
        expect(avroToTypeScript(schema)).toContain("values: Array<string | number>;");
    });

    test("keeps the [] suffix for non-union item types", () => {
        const schema = {
            type: "record",
            name: "Plain",
            fields: [
                { name: "strings", type: { type: "array", items: "string" } },
                { name: "nested", type: { type: "array", items: { type: "array", items: "int" } } },
            ],
        } as unknown as Schema;
        const out = avroToTypeScript(schema);
        expect(out).toContain("strings: string[];");
        expect(out).toContain("nested: number[][];");
    });
});

import { Content } from "@prismicio/client";
import { SliceComponentProps } from "@prismicio/react";

/**
 * Props for `BigText`.
 */
export type BigTextProps = SliceComponentProps<Content.BigTextSlice>;

/**
 * Component for "BigText" Slices.
 */
const BigText = ({ slice }: BigTextProps): JSX.Element => {
  return (
    <section
      id="zest"
      data-slice-type={slice.slice_type}
      data-slice-variation={slice.variation}
      className="outro overflow-hidden text-center"
    >
      <h2 aria-label="Soda with a little zest">
        <span className="soda-line">
          S
          <span className="citrus">
            O
            <svg aria-hidden="true" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="50" fill="currentColor" />
              {Array.from({ length: 8 }, (_, i) => (
                <path
                  key={i}
                  transform={`rotate(${i * 45} 50 50)`}
                  d="M47.6 43.5 36.8 15.7 Q35.6 12.4 39 11.5 A40 40 0 0 1 61 11.5 Q64.4 12.4 63.2 15.7 L52.4 43.5 Q50 49 47.6 43.5Z"
                  fill="var(--coral)"
                />
              ))}
              <path
                d="M46 29q-5-8 0-8t0 8M74 53q9-1 7 3t-7-3M30 67q-4 9-7 5t7-5"
                fill="currentColor"
              />
            </svg>
          </span>
          DA
        </span>
        <span className="little-line">WITH A LITTLE</span>
        <span className="zest-line">ZEST</span>
      </h2>
      <a className="zest-button" href="#flavours">
        Find your flavour
      </a>
    </section>
  );
};

export default BigText;

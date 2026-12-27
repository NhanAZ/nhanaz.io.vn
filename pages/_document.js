import Document, { Head, Html, Main, NextScript } from "next/document";

class SiteDocument extends Document {
  static async getInitialProps(context) {
    const initialProps = await Document.getInitialProps(context);
    const pagePath = context.pathname || "";
    const requestPath = context.req?.url || "";
    const locale = pagePath.startsWith("/en/")
      || requestPath === "/en"
      || requestPath.startsWith("/en/")
      ? "en"
      : "vi";
    return {
      ...initialProps,
      locale,
    };
  }

  render() {
    return (
      <Html lang={this.props.locale}>
        <Head>
          <script src="/assets/js/markdown-index.js" />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default SiteDocument;

.PHONY: all build test lint docs sbom clean

all: build

build:
	mise exec -- pnpm build

test:
	pnpm test

lint:
	pnpm run dev:lint:stylus

docs:
	mise exec -- pnpm run build:reference

sbom:
	pnpm run build:package

clean:
	pnpm run dev:clean:directory

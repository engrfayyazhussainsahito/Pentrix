FROM ubuntu:24.04
RUN apt-get update && apt-get install -y --no-install-recommends sudo findutils acl && rm -rf /var/lib/apt/lists/*
COPY setup.sh /opt/setup.sh
RUN bash /opt/setup.sh
USER alice
WORKDIR /home/alice
CMD ["sleep", "infinity"]
